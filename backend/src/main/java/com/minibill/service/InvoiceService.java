package com.minibill.service;

import com.minibill.dto.*;
import com.minibill.exception.ConflictException;
import com.minibill.exception.ResourceNotFoundException;
import com.minibill.model.*;
import com.minibill.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;

    public InvoiceService(InvoiceRepository invoiceRepository, CustomerRepository customerRepository, ProductRepository productRepository) {
        this.invoiceRepository = invoiceRepository;
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public Page<InvoiceSummaryResponse> getInvoices(Pageable pageable) {
        Page<Invoice> invoices = invoiceRepository.findAll(pageable);
        return invoices.map(this::mapToSummary);
    }

    @Transactional(readOnly = true)
    public InvoiceDetailResponse getInvoiceById(UUID id) {
        Invoice invoice = invoiceRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + id));
        return mapToDetail(invoice);
    }

    public synchronized String generateNextInvoiceNumber() {
        return invoiceRepository.findFirstByOrderByCreatedAtDesc()
                .map(inv -> {
                    String lastNum = inv.getInvoiceNumber();
                    try {
                        if (lastNum != null && lastNum.startsWith("INV-")) {
                            int num = Integer.parseInt(lastNum.substring(4));
                            return String.format("INV-%04d", num + 1);
                        }
                    } catch (NumberFormatException e) {
                        // ignore and fallback
                    }
                    return "INV-0001";
                })
                .orElse("INV-0001");
    }

    public InvoiceDetailResponse createInvoice(InvoiceRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.getCustomerId()));

        if (!customer.isActive()) {
            throw new ConflictException("Cannot create invoice for an inactive customer");
        }

        String invoiceNumber = generateNextInvoiceNumber();

        Invoice invoice = Invoice.builder()
                .invoiceNumber(invoiceNumber)
                .customer(customer)
                .subtotal(BigDecimal.ZERO)
                .tax(BigDecimal.ZERO)
                .total(BigDecimal.ZERO)
                .items(new ArrayList<>())
                .build();

        BigDecimal invoiceSubtotal = BigDecimal.ZERO;
        BigDecimal invoiceTax = BigDecimal.ZERO;
        BigDecimal invoiceTotal = BigDecimal.ZERO;

        List<InvoiceItem> invoiceItems = new ArrayList<>();

        for (InvoiceItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + itemReq.getProductId()));

            if (!product.isActive()) {
                throw new ConflictException("Product is inactive: " + product.getName());
            }

            if (product.getStock() < itemReq.getQuantity()) {
                throw new ConflictException("Insufficient stock for product: " + product.getName() 
                        + ". Requested: " + itemReq.getQuantity() + ", Available: " + product.getStock());
            }

            // Deduct stock atomically
            product.setStock(product.getStock() - itemReq.getQuantity());
            productRepository.save(product);

            BigDecimal unitPrice = product.getPrice();
            BigDecimal quantityVal = BigDecimal.valueOf(itemReq.getQuantity());
            BigDecimal itemSubtotal = unitPrice.multiply(quantityVal);
            
            BigDecimal taxRate = product.getTaxPercent().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
            BigDecimal itemTax = itemSubtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal itemTotal = itemSubtotal.add(itemTax);

            InvoiceItem invoiceItem = InvoiceItem.builder()
                    .invoice(invoice)
                    .product(product)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(unitPrice)
                    .taxAmount(itemTax)
                    .total(itemTotal)
                    .build();

            invoiceItems.add(invoiceItem);

            invoiceSubtotal = invoiceSubtotal.add(itemSubtotal);
            invoiceTax = invoiceTax.add(itemTax);
            invoiceTotal = invoiceTotal.add(itemTotal);
        }

        invoice.setSubtotal(invoiceSubtotal.setScale(2, RoundingMode.HALF_UP));
        invoice.setTax(invoiceTax.setScale(2, RoundingMode.HALF_UP));
        invoice.setTotal(invoiceTotal.setScale(2, RoundingMode.HALF_UP));
        invoice.getItems().addAll(invoiceItems);

        Invoice savedInvoice = invoiceRepository.save(invoice);
        return mapToDetail(savedInvoice);
    }

    private InvoiceSummaryResponse mapToSummary(Invoice invoice) {
        return InvoiceSummaryResponse.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .customerId(invoice.getCustomer().getId())
                .customerName(invoice.getCustomer().getName())
                .subtotal(invoice.getSubtotal())
                .tax(invoice.getTax())
                .total(invoice.getTotal())
                .createdAt(invoice.getCreatedAt())
                .build();
    }

    private InvoiceDetailResponse mapToDetail(Invoice invoice) {
        List<InvoiceItemResponse> items = invoice.getItems().stream()
                .map(item -> InvoiceItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .productSku(item.getProduct().getSku())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .taxAmount(item.getTaxAmount())
                        .total(item.getTotal())
                        .build())
                .toList();

        return InvoiceDetailResponse.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .customerId(invoice.getCustomer().getId())
                .customerName(invoice.getCustomer().getName())
                .subtotal(invoice.getSubtotal())
                .tax(invoice.getTax())
                .total(invoice.getTotal())
                .createdAt(invoice.getCreatedAt())
                .items(items)
                .build();
    }
}

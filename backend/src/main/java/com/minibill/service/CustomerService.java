package com.minibill.service;

import com.minibill.dto.CustomerRequest;
import com.minibill.exception.ConflictException;
import com.minibill.exception.ResourceNotFoundException;
import com.minibill.model.Customer;
import com.minibill.repository.CustomerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public Page<Customer> getCustomers(String search, Pageable pageable) {
        return customerRepository.searchActiveCustomers(search, pageable);
    }

    @Transactional(readOnly = true)
    public Customer getCustomerById(UUID id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }

    public Customer createCustomer(CustomerRequest request) {
        if (customerRepository.existsByPhone(request.getPhone())) {
            throw new ConflictException("Phone number already exists: " + request.getPhone());
        }

        Customer customer = Customer.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .address(request.getAddress())
                .active(request.isActive())
                .build();

        return customerRepository.save(customer);
    }

    public Customer updateCustomer(UUID id, CustomerRequest request) {
        Customer customer = getCustomerById(id);

        if (customerRepository.existsByPhoneAndIdNot(request.getPhone(), id)) {
            throw new ConflictException("Phone number already exists: " + request.getPhone());
        }

        customer.setName(request.getName());
        customer.setPhone(request.getPhone());
        customer.setEmail(request.getEmail());
        customer.setAddress(request.getAddress());
        customer.setActive(request.isActive());

        return customerRepository.save(customer);
    }

    public void softDeleteCustomer(UUID id) {
        Customer customer = getCustomerById(id);
        customer.setActive(false);
        customerRepository.save(customer);
    }
}

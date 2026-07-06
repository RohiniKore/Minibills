package com.minibill.repository;

import com.minibill.model.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    
    Optional<Invoice> findFirstByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"customer", "items", "items.product"})
    Optional<Invoice> findWithDetailsById(UUID id);

    Page<Invoice> findAll(Pageable pageable);
}

package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.entity.Payment;
import com.ecommerce.paymentservice.exception.PaymentNotFoundException;
import com.ecommerce.paymentservice.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository repository;

    public PaymentService(PaymentRepository repository) {
        this.repository = repository;
    }

    public Payment createPayment(Payment payment) {
        if (payment.getPaymentStatus() == null || payment.getPaymentStatus().isBlank()) {
            payment.setPaymentStatus("SUCCESS");
        }
        if (payment.getTransactionId() == null || payment.getTransactionId().isBlank()) {
            payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        payment.setPaymentDate(LocalDateTime.now());
        return repository.save(payment);
    }

    public List<Payment> getAllPayments() {
        return repository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException(id));
    }

    public Payment updatePayment(Long id, Payment updated) {
        Payment payment = getPaymentById(id);
        payment.setOrderId(updated.getOrderId());
        payment.setAmount(updated.getAmount());
        payment.setPaymentMethod(updated.getPaymentMethod());
        if (updated.getPaymentStatus() != null && !updated.getPaymentStatus().isBlank()) {
            payment.setPaymentStatus(updated.getPaymentStatus());
        }
        return repository.save(payment);
    }

    public void deletePayment(Long id) {
        Payment payment = getPaymentById(id);
        repository.delete(payment);
    }
}

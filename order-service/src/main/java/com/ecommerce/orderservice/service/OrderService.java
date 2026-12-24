
package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.entity.Order;
import com.ecommerce.orderservice.repository.OrderRepository;
import com.ecommerce.orderservice.exception.OrderNotFoundException;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository repository;

    // Constructor injection
    public OrderService(OrderRepository repository) {
        this.repository = repository;
    }

    // Place a new order
    public Order placeOrder(Order order) {

        if (order.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                "Quantity must be greater than zero"
            );
        }

        if (order.getTotalPrice() == null ||
            order.getTotalPrice().signum() <= 0) {
            throw new IllegalArgumentException(
                "Total price must be greater than zero"
            );
        }

        order.setId(null);
        order.setStatus("PLACED");
        order.setOrderDate(
            java.time.LocalDateTime.now()
        );

        return repository.save(order);
    }

    // Get all orders
    public List<Order> getAllOrders() {
        return repository.findAll();
    }

    // Get order by ID
    public Order getOrderById(Long id) {
        return repository.findById(id)
                .orElseThrow(
                    () -> new OrderNotFoundException(id)
                );
    }

    // Update order status
    public Order updateOrderStatus(Long id, String status) {

        Order order = getOrderById(id);

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException(
                "Order status cannot be empty"
            );
        }

        order.setStatus(status.toUpperCase());

        return repository.save(order);
    }
}

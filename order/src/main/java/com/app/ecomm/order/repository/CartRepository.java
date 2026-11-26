package com.app.ecomm.order.repository;

import com.app.ecomm.order.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CartRepository extends JpaRepository<CartItem, Long> {

    CartItem findByUserIdAndProductId(String userID, String productID);

    void deleteByUserIdAndProductId(String userID, String productID);

    List<CartItem> findByUserId(String userID);

    void deleteByUserId(String userID);
}

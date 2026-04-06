package com.immigration.repository;

import com.immigration.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findBySenderEmailAndReceiverEmailOrReceiverEmailAndSenderEmailOrderBySentAtAsc(
        String s1, String r1, String r2, String s2
    );
    List<Message> findByReceiverEmailAndIsReadFalse(String receiverEmail);
}

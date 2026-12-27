package com.diploma.medfast.email.repository;

import com.diploma.medfast.email.model.EmailTokenType;
import com.diploma.medfast.email.model.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

	Optional<EmailVerificationToken> findByTokenHash(String tokenHash);

	Optional<EmailVerificationToken> findTopByUserEmailAndTypeOrderByCreatedAtDesc(String email, EmailTokenType type);

	void deleteByUser_IdAndType(Long userId, EmailTokenType type);

}

package com.diploma.medfast.refreshtoken.service;

import com.diploma.medfast.refreshtoken.model.RefreshToken;
import com.diploma.medfast.user.model.User;

public interface RefreshTokenService {

	RefreshToken getByToken(String token);

	RefreshToken createToken(User user);

	RefreshToken rotateToken(RefreshToken refreshToken);

	void verifyExpiration(RefreshToken token);

	void revokeRefreshToken(String tokenValue);

	void deleteAllExpired();

}

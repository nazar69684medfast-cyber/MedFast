package com.diploma.medfast.profile.service;

import com.diploma.medfast.profile.dto.request.ProfileRequestDto;
import com.diploma.medfast.profile.dto.response.ProfileResponseDto;

public interface ProfileService {

	ProfileResponseDto getProfile(Long userId);

	void updateProfile(Long userId, ProfileRequestDto profileRequestDto);

}

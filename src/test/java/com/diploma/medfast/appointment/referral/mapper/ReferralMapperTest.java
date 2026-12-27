package com.diploma.medfast.appointment.referral.mapper;

import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.appointment.referral.dto.ReferralCreateDto;
import com.diploma.medfast.appointment.referral.dto.ReferralResponseDto;
import com.diploma.medfast.appointment.referral.model.Referral;
import com.diploma.medfast.appointment.referral.model.ReferralStatus;
import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.service.model.ProvidedService;
import com.diploma.medfast.user.model.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class ReferralMapperTest {

	private ReferralMapper mapper;

	@BeforeEach
	void setUp() {
		mapper = Mappers.getMapper(ReferralMapper.class);
	}

	@Test
	void toEntityMapsAllRequiredFieldsAndSetsActiveStatus() {
		ReferralCreateDto dto = new ReferralCreateDto(1L, 2L, AppointmentType.VISIT, LocalDate.now().plusDays(7));
		Patient patient = new Patient();
		patient.setId(1L);
		Doctor doctor = new Doctor();
		doctor.setId(2L);
		ProvidedService service = new ProvidedService();
		service.setId(3L);
		service.setName("Blood test");
		service.setDescription("Basic");
		service.setPrice(BigDecimal.ONE);
		service.setDuration(15);

		Referral referral = mapper.toEntity(dto, patient, doctor, service);

		assertThat(referral.getId()).isNull();
		assertThat(referral.getPatient()).isSameAs(patient);
		assertThat(referral.getDoctor()).isSameAs(doctor);
		assertThat(referral.getService()).isSameAs(service);
		assertThat(referral.getAppointmentType()).isEqualTo(AppointmentType.VISIT);
		assertThat(referral.getExpiresAt()).isEqualTo(dto.expiresAt());
		assertThat(referral.getStatus()).isEqualTo(ReferralStatus.ACTIVE);
	}

	@Test
	void toDtoCopiesIdServiceExpiresAtStatusAndDoctorName() {
		Referral referral = new Referral();
		referral.setId(9L);
		referral.setExpiresAt(LocalDate.now().plusDays(3));
		referral.setStatus(ReferralStatus.USED);
		referral.setAppointmentType(AppointmentType.VISIT);
		ProvidedService service = new ProvidedService();
		service.setId(99L);
		service.setName("Complex Diagnosis");
		referral.setService(service);
		User user = new User();
		user.setFirstName("Gregory");
		user.setLastName("House");
		Doctor doctor = new Doctor();
		doctor.setUser(user);
		referral.setDoctor(doctor);

		ReferralResponseDto dto = mapper.toDto(referral);

		assertThat(dto.id()).isEqualTo(referral.getId());
		assertThat(dto.serviceId()).isEqualTo(service.getId());
		assertThat(dto.serviceName()).isEqualTo("Complex Diagnosis");
		assertThat(dto.appointmentType()).isEqualTo(AppointmentType.VISIT);
		assertThat(dto.doctorName()).isEqualTo("Gregory House");
		assertThat(dto.expiresAt()).isEqualTo(referral.getExpiresAt());
		assertThat(dto.status()).isEqualTo(referral.getStatus());
	}

}

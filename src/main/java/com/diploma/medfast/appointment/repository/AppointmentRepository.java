package com.diploma.medfast.appointment.repository;

import com.diploma.medfast.appointment.dto.AppointmentListItemDto;
import com.diploma.medfast.appointment.dto.DoctorAppointmentItemDto;
import com.diploma.medfast.appointment.model.Appointment;
import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts;
import java.time.LocalDate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

	@Query("""
			    SELECT new com.diploma.medfast.appointment.dto.AppointmentListItemDto(
			        a.id, a.type, a.status, a.date, a.time
			    )
			    FROM Appointment a
			    WHERE a.patient.id = :patientId
			""")
	Page<AppointmentListItemDto> findListItemsByPatientId(@Param("patientId") Long patientId, Pageable pageable);

	@Query("""
			    SELECT new com.diploma.medfast.appointment.dto.DoctorAppointmentItemDto(
			        a.id,
			        CONCAT(a.patient.user.firstName, ' ', a.patient.user.lastName),
			        a.referral.service.name,
			        a.type, a.status, a.date, a.time
			    )
			    FROM Appointment a
			    WHERE a.referral.doctor.id = :doctorId
			""")
	Page<DoctorAppointmentItemDto> findScheduleByDoctorId(@Param("doctorId") Long doctorId, Pageable pageable);

	@Query("""
			    SELECT new com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts(
			        COUNT(a),
			        COALESCE(SUM(CASE WHEN a.status = 'SCHEDULED' THEN 1 ELSE 0 END), 0),
			        COALESCE(SUM(CASE WHEN a.status = 'CANCELLED' THEN 1 ELSE 0 END), 0),
			        COALESCE(SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END), 0),
			        COALESCE(SUM(CASE WHEN a.status = 'MISSED'    THEN 1 ELSE 0 END), 0)
			    )
			    FROM Appointment a
			    WHERE a.date BETWEEN :startDate AND :endDate
			""")
	AppointmentStatusCounts getAllStatusStatistics(@Param("startDate") LocalDate startDate,
			@Param("endDate") LocalDate endDate);

	@Query("""
			    SELECT new com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts(
			        COUNT(a),
			        COALESCE(SUM(CASE WHEN a.status = 'SCHEDULED' THEN 1 ELSE 0 END), 0),
			        COALESCE(SUM(CASE WHEN a.status = 'CANCELLED' THEN 1 ELSE 0 END), 0),
			        COALESCE(SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END), 0),
			        COALESCE(SUM(CASE WHEN a.status = 'MISSED'    THEN 1 ELSE 0 END), 0)
			    )
			    FROM Appointment a
			    WHERE a.date BETWEEN :startDate AND :endDate
			      AND a.type = :type
			""")
	AppointmentStatusCounts getStatusStatisticsByType(@Param("startDate") LocalDate startDate,
			@Param("endDate") LocalDate endDate, @Param("type") AppointmentType type);

	@Query("""
			SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END
			FROM Appointment a
			WHERE a.patient.id = :patientId
			  AND a.referral.doctor.id = :doctorId
			  AND a.status = :status
			""")
	boolean existsByPatientIdAndDoctorIdAndStatus(@Param("patientId") Long patientId, @Param("doctorId") Long doctorId,
			@Param("status") AppointmentStatus status);

}

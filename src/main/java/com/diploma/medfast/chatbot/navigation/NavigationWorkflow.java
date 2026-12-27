package com.diploma.medfast.chatbot.navigation;

import static com.diploma.medfast.user.model.RoleType.ADMIN;
import static com.diploma.medfast.user.model.RoleType.DOCTOR;
import static com.diploma.medfast.user.model.RoleType.PATIENT;

import com.diploma.medfast.user.model.RoleType;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import lombok.Getter;

/**
 * The predefined application workflows the assistant can explain. The LLM only picks one
 * of these; the steps shown to the user always come from here. Keep the steps in line
 * with the frontend when a page changes.
 */
@Getter
public enum NavigationWorkflow {

	BOOK_APPOINTMENT("Book an appointment", Set.of(PATIENT),
			"You need an active referral, which already sets the doctor and the service. "
					+ "If you don't have one, ask your doctor for it in \"Messages\".",
			"Open \"Book\" in the left menu.", "Click \"Book\" on one of your referrals.", "Choose a date and time.",
			"Click \"Confirm booking\"."),
	RESCHEDULE_APPOINTMENT("Reschedule an appointment", Set.of(PATIENT), "Only scheduled appointments can be moved.",
			"Open \"Appointments\" in the left menu.", "Click \"Reschedule\" next to the appointment.",
			"Choose a new date and time.", "Click \"Save\"."),
	CANCEL_APPOINTMENT("Cancel an appointment", Set.of(PATIENT), "Only scheduled appointments can be cancelled.",
			"Open \"Appointments\" in the left menu.", "Click \"Cancel\" next to the appointment."),
	VIEW_APPOINTMENTS("See my appointments", Set.of(PATIENT), null, "Open \"Appointments\" in the left menu."),
	VIEW_VISITS("See my visits", Set.of(PATIENT), null, "Open \"Visits\" in the left menu.",
			"Switch between upcoming and past visits with the tabs at the top."),
	VIEW_LAB_RESULTS("See my lab results", Set.of(PATIENT), "The link appears once the result is ready.",
			"Open \"Records\" in the left menu.", "Find the test under \"Lab results\".",
			"Click \"View\" to open the result."),
	VIEW_PRESCRIPTIONS("See my referrals and prescriptions", Set.of(PATIENT), null,
			"Open \"Records\" in the left menu.", "Look under \"Active prescriptions\"."),
	VIEW_VISIT_SUMMARIES("See my saved visit summaries", Set.of(PATIENT), null, "Open \"Records\" in the left menu.",
			"Scroll down to \"Visit summaries\"."),
	FIND_DOCTOR("Find a doctor", Set.of(PATIENT), null, "Open \"Doctors\" in the left menu.",
			"Click a doctor to see their specializations, contacts and reviews."),
	REVIEW_DOCTOR("Review a doctor", Set.of(PATIENT),
			"You can review a doctor once, after a completed appointment with them.",
			"Open \"Doctors\" in the left menu.", "Click the doctor you want to review.",
			"Choose a rating and write a comment.", "Click \"Submit review\"."),
	REVIEW_CLINIC("Review a clinic", Set.of(PATIENT), "You can review each clinic once.",
			"Open \"Clinic reviews\" in the left menu.", "Choose the clinic.", "Choose a rating and write a comment.",
			"Click \"Submit review\"."),
	PAY_FOR_SERVICE("Pay for a service", Set.of(PATIENT), null, "Open \"Services\" in the left menu.",
			"Click \"Pay\" on the service.", "Complete the payment on the Stripe page that opens."),
	MESSAGE_DOCTOR("Message a doctor", Set.of(PATIENT), null, "Open \"Messages\" in the left menu.",
			"Choose a doctor in \"Start a chat with…\" and click \"Start chat\", or open an existing chat.",
			"Type your message and click \"Send\"."),
	UPDATE_PROFILE("Update my profile", Set.of(PATIENT), null, "Open \"Profile\" in the left menu.",
			"Edit your personal details, contacts or address.", "Click \"Save changes\"."),

	MANAGE_SCHEDULE("Manage my schedule", Set.of(DOCTOR), "The buttons depend on the status of the appointment.",
			"Open \"Schedule\" in the left menu.", "Find the appointment.",
			"Use \"Start\", \"Complete\", \"Missed\" or \"Cancel\" in the Actions column."),
	ISSUE_REFERRAL("Issue a referral", Set.of(DOCTOR), null, "Open \"Issue referral\" in the left menu.",
			"Choose the patient, service, appointment type and \"Valid until\" date.", "Click \"Issue referral\"."),
	ORDER_LAB_TESTS("Order lab tests", Set.of(DOCTOR), null, "Open \"Order labs\" in the left menu.",
			"Choose the patient, clinic, date and time.", "Select at least one lab test.",
			"Click \"Create lab order\"."),
	CREATE_ONLINE_CONSULTATION("Create an online consultation", Set.of(DOCTOR), null,
			"Open \"Online consults\" in the left menu.", "Choose the patient, date and time.",
			"Paste the meeting link.", "Click \"Create consultation\"."),
	MESSAGE_PATIENT("Message a patient", Set.of(DOCTOR), "Patients start the conversation.",
			"Open \"Messages\" in the left menu.", "Choose the patient's chat.",
			"Type your message and click \"Send\"."),

	MANAGE_USERS("Edit a user", Set.of(ADMIN), null, "Open \"Users\" in the left menu.",
			"Click \"Edit\" next to the user.", "Change the details and click \"Save\"."),
	MANAGE_DOCTORS("Add, edit or delete a doctor", Set.of(ADMIN), null, "Open \"Doctors\" in the left menu.",
			"Click \"Add doctor\", or \"Edit\" or \"Delete\" next to an existing one.",
			"When adding or editing, fill in the form and click \"Save\"."),
	MANAGE_SERVICES("Add, edit or delete a service", Set.of(ADMIN), null, "Open \"Services\" in the left menu.",
			"Click \"Add service\", or \"Edit\" or \"Delete\" next to an existing one.",
			"When adding or editing, fill in the form and click \"Save\"."),
	MANAGE_SPECIALIZATIONS("Add, edit or delete a specialization", Set.of(ADMIN), null,
			"Open \"Specializations\" in the left menu.",
			"Click \"Add specialization\", or \"Edit\" or \"Delete\" next to an existing one.",
			"When adding or editing, fill in the form and click \"Save\"."),
	VIEW_PURCHASES("See the purchases report", Set.of(ADMIN), null, "Open \"Purchases\" in the left menu.",
			"Choose the \"From\" and \"To\" dates.", "Click \"Apply\"."),
	VIEW_STATISTICS("See statistics", Set.of(ADMIN), null, "Open \"Statistics\" in the left menu.",
			"Choose \"By clinic\" or \"By doctor\".", "Select the clinic or doctor and the dates.", "Click \"Apply\"."),

	VIEW_NOTIFICATIONS("See my notifications", Set.of(PATIENT, DOCTOR), null,
			"Click the bell icon in the top right corner."),
	CHANGE_PASSWORD("Change my password", Set.of(PATIENT, DOCTOR, ADMIN), null, "Open \"Security\" in the left menu.",
			"Enter your current password, then the new one twice.", "Click \"Change password\"."),
	LOG_OUT("Log out", Set.of(PATIENT, DOCTOR, ADMIN), null, "Click \"Log out\" in the top right corner.");

	private final String title;

	private final Set<RoleType> roles;

	private final String note;

	private final List<String> steps;

	NavigationWorkflow(String title, Set<RoleType> roles, String note, String... steps) {
		this.title = title;
		this.roles = roles;
		this.note = note;
		this.steps = List.of(steps);
	}

	public boolean isAvailableTo(RoleType role) {
		return roles.contains(role);
	}

	public static List<NavigationWorkflow> availableTo(RoleType role) {
		return Arrays.stream(values()).filter(workflow -> workflow.isAvailableTo(role)).toList();
	}

}

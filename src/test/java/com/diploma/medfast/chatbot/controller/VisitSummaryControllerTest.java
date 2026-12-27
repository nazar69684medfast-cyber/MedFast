package com.diploma.medfast.chatbot.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.diploma.medfast.AbstractControllerIntegrationTest;
import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

class VisitSummaryControllerTest extends AbstractControllerIntegrationTest {

	private static final String URL = "/chatbot/summaries";

	private static final Map<String, Object> REPORT = Map.of("mainSymptoms", List.of("headache"), "duration", "4 days",
			"durationHours", 96, "severityScore", 6, "associatedSymptoms", List.of("nausea", "dizziness"), "context",
			List.of("allergic to penicillin"));

	@Test
	void shouldSaveListAndDeleteSummary() throws Exception {
		login("jane.doe@mail.com", "pass");

		String created = performRequest(HttpMethod.POST, URL, REPORT).andExpect(status().isCreated())
			.andExpect(jsonPath("$.data.riskLevel").value("MEDIUM"))
			.andExpect(jsonPath("$.data.createdAt").isNotEmpty())
			.andReturn()
			.getResponse()
			.getContentAsString();
		int id = JsonPath.read(created, "$.data.id");

		performRequest(HttpMethod.GET, URL, null).andExpect(status().isOk())
			.andExpect(jsonPath("$.data", hasSize(1)))
			.andExpect(jsonPath("$.data[0].associatedSymptoms", hasSize(2)))
			.andExpect(jsonPath("$.data[0].severity").value("6/10 (moderate)"));

		performRequest(HttpMethod.DELETE, URL + "/{id}", null, id).andExpect(status().isNoContent());
		performRequest(HttpMethod.GET, URL, null).andExpect(jsonPath("$.data", hasSize(0)));
	}

	@Test
	void shouldRejectIncompleteReport() throws Exception {
		login("jane.doe@mail.com", "pass");

		performRequest(HttpMethod.POST, URL, Map.of("mainSymptoms", List.of("headache")))
			.andExpect(status().isBadRequest());
	}

	@Test
	void shouldReturn404WhenSummaryDoesNotExist() throws Exception {
		login("jane.doe@mail.com", "pass");

		performRequest(HttpMethod.DELETE, URL + "/{id}", null, 999).andExpect(status().isNotFound());
	}

	@Test
	void shouldBeForbiddenForDoctor() throws Exception {
		login("house@med.com", "pass");

		performRequest(HttpMethod.GET, URL, null).andExpect(status().isForbidden());
	}

}

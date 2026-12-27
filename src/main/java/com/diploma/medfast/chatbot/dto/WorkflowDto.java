package com.diploma.medfast.chatbot.dto;

import com.diploma.medfast.chatbot.navigation.NavigationWorkflow;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "Step-by-step instructions for one application workflow")
public record WorkflowDto(NavigationWorkflow id, String title, List<String> steps, String note) {

	public static WorkflowDto from(NavigationWorkflow workflow) {
		return new WorkflowDto(workflow, workflow.getTitle(), workflow.getSteps(), workflow.getNote());
	}

}

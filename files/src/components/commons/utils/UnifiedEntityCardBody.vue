<template>
	<div class="pa-3">
		<unified-entity-card-body-template
			:enable-anchor="enableAnchor"
			:enable-additional-details="enableAdditionalDetails"
		>
			<template v-slot:title>
				<slot name="title">
					{{ $t('app.label.TITLE') }}
				</slot>
			</template>
			<template v-slot:anchor>
				<div class="d-flex flex-row align-center justify-end">
					<slot name="anchor">
						{{ $t('app.label.ANCHOR') }}
					</slot>
				</div>
			</template>
			<template v-slot:attributes>
				<slot name="attributes">
					{{ $t('app.label.ATTRIBUTES') }}
				</slot>
			</template>
			<template v-slot:additionalAttributes>
				<slot name="additionalAttributes">
					{{ $t('app.label.ADDITIONAL_ATTRIBUTES') }}
				</slot>
			</template>
			<template v-slot:additionalDetails>
				<slot name="additionalDetails">
					{{ $t('app.label.ADDITIONAL_DETAILS') }}
				</slot>
			</template>
			<template v-slot:actions>
				<div class="d-flex flex-row align-center justify-end">
					<div>
						<slot name="actions">
							<v-btn icon @click.stop="() => {}">
								<v-icon>
									{{ globalIcons.actions.more }}
								</v-icon>
							</v-btn>
						</slot>
					</div>
				</div>
			</template>
		</unified-entity-card-body-template>
	</div>
</template>

<script>
import UnifiedEntityCardBodyTemplate from '@/components/commons/utils/UnifiedEntityCardBodyTemplate';
export default {
	name: 'UnifiedEntityCardBody',
	components: { UnifiedEntityCardBodyTemplate },
	props: {
		enableAnchor: {
			type: Boolean,
		},
		enableAdditionalDetails: {
			type: Boolean,
		},
	},
};
</script>

<style scoped></style>

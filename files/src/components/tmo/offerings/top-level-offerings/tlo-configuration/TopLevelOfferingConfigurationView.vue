<template>
	<v-card class="px-8 py-4">
		<entity-form
			details-fields-name="formTLOConfiguration"
			:input-entity="mappedEntity"
			disable-actions
		>
			<template
				v-slot:custom.view.restrictedUpgradedTo="{ entityToView: { restrictedUpgradedTo } }"
			>
				<div v-for="item in restrictedUpgradedTo" :key="item.id">
					{{ item.name }}
				</div>
				<template v-if="restrictedUpgradedTo === null || restrictedUpgradedTo === undefined"
					>—</template
				>
			</template>
			<template v-slot:custom.view.partners="{ entityToView: { partners } }">
				<div v-for="partner in partners" :key="partner.id">
					<entity-router-link v-if="partner.type" :entity="partner" />
					<template v-else>{{ partner.name }}</template>
				</div>
			</template>
			<template v-slot:custom.view.wizardPricePlans="{ entityToView: { wizardPricePlans } }">
				<div v-for="plan in wizardPricePlans" :key="plan.id">
					<entity-router-link v-if="plan.type" :entity="plan" :displayFlex="true" />
					<template v-else
						>{{ plan.name }}
						<span v-if="plan.defaultPP">(Default)</span>
					</template>
				</div>
				<template v-if="wizardPricePlans === null || wizardPricePlans === undefined">—</template>
			</template>
		</entity-form>
	</v-card>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'TopLevelOfferingConfigurationView',
	components: {
		EntityForm,
		EntityRouterLink,
	},
	props: {
		entity: {
			type: Object,
		},
	},
	data() {
		return {
			mappedEntity: {},
		};
	},
	created() {
		this.mappedEntity = { ...this.entity };
		this.fetchPricingData();
	},
	methods: {
		async fetchPricingData() {
			if (!this.mappedEntity.wizardPricePlans) {
				return;
			}

			if (this.mappedEntity?.compatibleBanOfferId) {
				const { data } = await RepositoryFactory.get('repoCompatibleBanOfferId').getList();
				if (data) {
					const compatibleBanOffer = data.filter(
						(x) => x.id === this.mappedEntity.compatibleBanOfferId
					);
					this.mappedEntity.compatibleBanOfferId = compatibleBanOffer.length
						? compatibleBanOffer[0].name
						: this.mappedEntity.compatibleBanOfferId;
				}
			}

			if (!this.mappedEntity?.defaultOffering) {
				this.mappedEntity.defaultOffering = false;
			}

			const repo = await RepositoryFactory.get('repoPricePlanList');
			this.mappedEntity.wizardPricePlans = await Promise.all(
				this.mappedEntity?.wizardPricePlans.map(async (plan) => {
					if (!plan.partner) {
						return { partner: this.mappedEntity.partners[0], ...plan };
					}
					if (!plan.name) {
						const { data: { name } = '-' } = await repo.get(plan.id);
						return { name: name ?? '—', ...plan };
					}
					return plan;
				})
			);
			this.mappedEntity = { ...this.mappedEntity }; //Triggers change detection to update child components
		},
	},
};
</script>

<style scoped></style>

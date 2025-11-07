<template>
	<entity-list
		ref="list"
		permission-type="ExtendedEntity"
		:pre-filter-query="computedFilter"
		delegate-creation
		delegate-modification
		entity-type="temporal"
		:card-wrapper="cardWrapper"
		@initModifyEntityDelegate="handleInitEditing"
	>
		<template v-slot:searchPrepend>
			<v-autocomplete
				:value="selectedSpec"
				:items="computedSpecs"
				:label="$t('app.tab.EXTENDED_ENTITY_SPEC')"
				:placeholder="$t('app.tab.EXTENDED_ENTITY_SPEC')"
				clearable
				filled
				rounded
				hide-details
				single-line
				dense
				class="mr-2"
				:append-icon="globalIcons.joystick.down"
				@change="handleSelectSpec"
			/>
		</template>

		<template v-slot:customCreationHeader>
			<entity-creation-button permission-type="ExtendedEntity" @click="handleInitCreation" />
		</template>
		<template v-slot:customTableCol="{ entity, customHeader }">
			<promise-renderer-with-cache
				v-if="getEntityReferenceFiledId(entity, customHeader)"
				:entity-id="getEntityReferenceFiledId(entity, customHeader)"
				:entity-change-request-id="entity.changeRequestId"
				repository-name="repoEntity"
			>
				<template v-slot:result="{ value }">
					<entity-router-link v-if="value && value['id']" :entity="value" />
					<div v-else>{{ value }}</div>
				</template>
			</promise-renderer-with-cache>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="dialog"
				entity-type="ExtendedEntity"
				:action="action"
				@close="dialog = false"
			>
				<extended-entity-form
					v-if="dialog"
					:action-override="action"
					:input-entity="tempExtendedEntity"
					:default-values="computedDefaultValues"
					@entityCreated="handleEntityCreated"
					@entitySaved="handleEntitySaved"
					@discard="handleDiscard"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import { mapGetters } from 'vuex';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import ExtendedEntityForm from '@/components/extended-entity/entity/ExtendedEntityForm';
import startCase from 'lodash-es/startCase';
import get from 'lodash-es/get';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import EntityRouterLink from '@/components/commons/EntityRouterLink';

export default {
	name: 'ExtendedEntityList',
	components: {
		ExtendedEntityForm,
		EntityCreationButton,
		EntityDialog,
		EntityList,
		PromiseRendererWithCache,
		EntityRouterLink,
	},
	props: {
		referenceId: {
			type: String,
		},
		referenceType: {
			type: String,
		},
		cardWrapper: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			selectedSpec: null,
			preFilter: null,
			dialog: false,
			tempExtendedEntity: null,
			action: 'create',
		};
	},
	computed: {
		...mapGetters('catalog', {
			getExtendedEntitySpecs: 'getExtendedEntitySpecs',
		}),
		computedSpecs() {
			return this.getExtendedEntitySpecs?.map((el) => {
				return {
					value: el.name,
					text: startCase(el.name),
				};
			});
		},
		computedFilter() {
			let filter;
			if (this.referenceId) {
				filter = this.preFilter
					? this.preFilter + ';' + `referenceId=="${this.referenceId}"`
					: `referenceId=="${this.referenceId}"`;
			} else {
				filter = this.preFilter;
			}
			return filter;
		},
		computedDefaultValues() {
			if (this.referenceId && this.referenceType) {
				return { referenceId: this.referenceId, referenceType: this.referenceType };
			} else return null;
		},
	},
	methods: {
		getEntityReferenceFiledId(entity, header) {
			let result = get(entity, header.value);
			return result;
		},
		handleSelectSpec(event) {
			this.selectedSpec = event;
			if (this.selectedSpec) {
				this.preFilter = `type=="${this.selectedSpec}"`;
			} else {
				this.preFilter = null;
			}
			this.$nextTick(() => {
				this.$refs?.list?.fetch({
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			});
		},
		handleInitCreation() {
			this.action = 'create';
			this.dialog = true;
		},
		handleEntityCreated() {
			this.dialog = false;
			this.$refs?.list?.fetch({
				withResetFetchOptions: true,
				withResetSearch: true,
			});
		},
		handleInitEditing(event) {
			this.tempExtendedEntity = event;
			this.action = 'edit';
			this.dialog = true;
		},
		handleEntitySaved() {
			this.handleDiscard();
			this.$refs?.list?.fetch({
				withResetFetchOptions: true,
				withResetSearch: true,
			});
		},
		handleDiscard() {
			this.dialog = false;
			this.tempExtendedEntity = null;
			this.action = 'create';
		},
	},
};
</script>

<style scoped></style>

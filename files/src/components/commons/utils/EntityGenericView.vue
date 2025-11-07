<template>
	<v-container v-if="cannotFetchOrPresentData">
		<v-row>
			<v-col>
				<v-alert type="info">
					{{ $t('app.error.CANNON_FETCH_REPRESENT_DATA') }}
				</v-alert>
			</v-col>
		</v-row>
	</v-container>
	<v-container v-else-if="entity" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="entity" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs>
					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab-item>
						<v-card elevation="1">
							<v-card-text class="pa-5">
								<entity-form
									action-override="view"
									:input-entity="entity"
									:details-fields-override="form"
									disable-controls
								/>
							</v-card-text>
						</v-card>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<v-container v-else>
		<v-row v-if="loading">
			<v-col>{{ $t('app.label.LOADING') }}</v-col>
		</v-row>
		<v-row v-else>
			<v-col></v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import { EventBus } from '@/plugins/event-bus';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import keysIn from 'lodash-es/keysIn';
import get from 'lodash-es/get';
import startCase from 'lodash-es/startCase';
import cloneDeep from 'lodash-es/cloneDeep';

const excludeFields = [
	'id',
	'name',
	'displayName',
	'description',
	'createdTimestamp',
	'updatedTimestamp',
	'type',
	'changeRequestId',
	'version',
];

export default {
	name: 'EntityGenericView',
	components: { EntityForm, EntityDetailsViewHeader },
	props: {
		type: {
			type: String,
		},
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			cannotFetchOrPresentData: false,
			meta: null,
			entity: null,
			form: null,
			loading: false,
		};
	},
	created() {
		this.meta = TypeMetaFactory.getMeta(this.type);
		if (this.meta) {
			this.fetch();
		} else {
			this.cannotFetchOrPresentData = true;
		}
	},
	methods: {
		fetch() {
			let repo = RepositoryFactory.get(this.meta.repository);
			if (repo) {
				this.loading = true;
				repo
					.getWithOpts({
						id: this.id,
						changeRequestId: this.changeRequestId,
					})
					.then((response) => {
						let entity = response.data[0];
						if (ConfigurationFactory.get(this.meta.form, 'ui')) {
							this.form = cloneDeep(ConfigurationFactory.get(this.meta.form, 'ui'));
						} else {
							let formTemp = cloneDeep(ConfigurationFactory.get('formEntityGeneric', 'ui'));
							formTemp.formRows[0].formRowCols.push({ formFields: [] });
							for (let key of keysIn(entity).sort((a, b) => (a > b ? 1 : -1))) {
								if (!excludeFields.includes(key)) {
									let field = {};
									let type = typeof get(entity, key);

									field['value'] = key;
									field['text'] = startCase(key);

									switch (type) {
										case 'string':
											field['type'] = 'text-input';
											break;
										case 'number':
											field['type'] = 'number-input';
											break;
										case 'boolean':
											field['type'] = 'checkbox';
											break;
										case 'object':
											field['type'] = 'json';
											break;
									}

									formTemp.formRows[0].formRowCols[1].formFields.push(field);
								}
							}
							this.form = formTemp;
						}

						this.entity = entity;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally((_) => {
						this.loading = false;
					});
			} else {
				this.cannotFetchOrPresentData = true;
			}
		},
	},
};
</script>

<style scoped></style>

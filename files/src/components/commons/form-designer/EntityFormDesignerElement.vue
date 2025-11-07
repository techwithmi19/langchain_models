<template>
	<div>
		<v-card v-if="item.type === 'image'" class="elevation-0 pa-2" :class="cardClass">
			<v-skeleton-loader type="image" boilerplate />
			<v-card-subtitle>{{ `${item.text} - ${item.type}` }}</v-card-subtitle>
		</v-card>

		<v-card
			v-else-if="['text-input', 'reference', 'storeReference'].includes(item.type)"
			class="elevation-0 pa-2"
			:class="cardClass"
		>
			<v-skeleton-loader type="text" boilerplate />
			<v-card-subtitle>{{ `${item.text} - ${item.type}` }}</v-card-subtitle>
		</v-card>

		<v-card
			v-else-if="item.type === 'text-description'"
			class="elevation-0 pa-2"
			:class="cardClass"
		>
			<v-skeleton-loader type="paragraph" boilerplate elevation="0" />
			<v-card-subtitle>{{ `${item.text} - ${item.type}` }}</v-card-subtitle>
		</v-card>

		<v-card v-else-if="item.type === 'url'" class="elevation-0 pa-2" :class="cardClass">
			<v-skeleton-loader type="text" boilerplate />
			<v-card-subtitle>{{ `${item.text} - ${item.type}` }}</v-card-subtitle>
		</v-card>

		<v-card v-else-if="item.type === 'list'" class="elevation-0 pa-2" :class="cardClass">
			<v-skeleton-loader type="text" boilerplate />
			<v-card-subtitle>
				{{ `${item.text} - ${item.type}, ${$t('app.label.LIST_NAME')}: ${item.listName}` }}
			</v-card-subtitle>
		</v-card>

		<v-card v-else class="elevation-0 pa-2" :class="cardClass">
			<v-skeleton-loader type="text" boilerplate />
			<v-card-subtitle>
				{{ `${item.text} - ${item.type}` }}
			</v-card-subtitle>
		</v-card>

		<v-btn
			v-if="!hideEditButton"
			color="primary"
			fab
			x-small
			:disabled="disableEditButton"
			style="position: relative; top: -25px !important; right: 10px !important"
			@click="$emit('editFormField')"
		>
			<v-icon>{{ globalIcons.actions.editSquare }}</v-icon>
		</v-btn>
	</div>
</template>

<script>
export default {
	name: 'EntityFormDesignerElement',
	props: {
		item: {
			type: Object,
		},
		hideEditButton: {
			type: Boolean,
		},
		disableEditButton: {
			type: Boolean,
		},
		cardClass: {
			type: String,
		},
	},
};
</script>

<style scoped></style>

<template>
	<div>
		<v-text-field
			v-bind="textFieldProps"
			:disabled="disabled"
			:loading="loading"
			:label="label"
			:value="textRepresentation"
			readonly
			:dense="dense"
			:error-messages="errorMessages"
			:outlined="outlined"
			:background-color="backgroundColor"
			:filled="filled"
			:rounded="rounded"
			:hide-details="hideDetails"
			:class="inputClass"
			append-icon="mdi-calendar-clock"
			@click="openDialog"
			@focus="$emit('focus', $event)"
			@blur="$emit('blur', $event)"
		>
			<template v-slot:progress>
				<slot name="progress">
					<v-progress-linear color="primary" indeterminate absolute height="2"></v-progress-linear>
				</slot>
			</template>

			<template v-slot:append-outer>
				<slot name="appendOuter"></slot>
			</template>
		</v-text-field>

		<v-dialog v-model="display" :width="dialogWidth" @click:outside="cancelDialog">
			<!--            <template v-slot:activator="{ on }">-->
			<!--                -->
			<!--            </template>-->
			<v-card>
				<v-card-text class="d-flex flex-column flex-grow-1 px-0 pt-0 bp-3">
					<!--					<v-container class="pa-0" fluid>-->
					<v-tabs
						v-model="activeTab"
						color="primary"
						fixed-tabs
						class="custom-date-time-picker-tabs"
					>
						<v-tabs-slider color="primary" />
						<v-tab key="calendar">
							<slot name="dateIcon">
								<v-icon>{{ globalIcons.label.calendar }}</v-icon>
							</slot>
						</v-tab>
						<v-tab key="timer" :disabled="dateSelected">
							<slot name="timeIcon">
								<v-icon>{{ globalIcons.label.clock }}</v-icon>
							</slot>
						</v-tab>
						<v-tab-item key="calendar">
							<v-date-picker
								v-model="date"
								v-bind="datePickerProps"
								full-width
								:locale="$i18n.locale"
								class="elevation-0 custom-picker-title"
								@input="showTimePicker"
							/>
						</v-tab-item>
						<v-tab-item key="timer">
							<v-time-picker
								ref="timer"
								v-model="time"
								v-bind="timePickerProps"
								full-width
								format="24hr"
								use-seconds
								class="v-time-picker-custom elevation-0 custom-picker-title"
							/>
						</v-tab-item>
					</v-tabs>
					<!--					</v-container>-->
					<v-spacer />
					<div class="d-flex flex-row align-center justify-end">
						<v-btn color="grey" text @click.native="clearHandler">
							{{ $t('app.label.CLEAR') }}
						</v-btn>
						<v-btn color="primary" text @click="okHandler">
							{{ $t('app.label.OK') }}
						</v-btn>
					</div>
				</v-card-text>
			</v-card>
		</v-dialog>
	</div>
</template>

<script>
import Formatters from '@/utils/Formatters';
import { mapGetters } from 'vuex';

const DEFAULT_DATE = '';
const DEFAULT_START_TIME = '12:00:00';
const DEFAULT_END_TIME = '23:59:59';
const DEFAULT_DATE_FORMAT = Formatters.DATE_FORMAT;
const DEFAULT_TIME_FORMAT = Formatters.TIME_FORMAT;
const DEFAULT_DIALOG_WIDTH = 340;

export default {
	name: 'EntityDatetimePicker',
	props: {
		value: {
			type: [Date, String],
			default: null,
		},
		disabled: {
			type: Boolean,
		},
		loading: {
			type: Boolean,
		},
		label: {
			type: String,
			default: '',
		},
		dialogWidth: {
			type: Number,
			default: DEFAULT_DIALOG_WIDTH,
		},
		dateFormat: {
			type: String,
			default: DEFAULT_DATE_FORMAT,
		},
		timeFormat: {
			type: String,
			default: DEFAULT_TIME_FORMAT,
		},
		textFieldProps: {
			type: Object,
		},
		datePickerProps: {
			type: Object,
		},
		timePickerProps: {
			type: Object,
		},
		timePickerFormat: {
			type: String,
		},
		errorMessages: {
			type: Array,
		},
		inactivate: {
			type: Boolean,
		},
		dense: {
			type: Boolean,
		},
		outlined: {
			type: Boolean,
		},
		backgroundColor: {
			type: String,
		},
		filled: {
			type: Boolean,
		},
		rounded: {
			type: Boolean,
		},
		hideDetails: {
			type: Boolean,
		},
		endDate: {
			type: Boolean,
			default: false,
		},
		inputClass: {
			type: String,
		},
	},
	data() {
		return {
			display: false,
			activeTab: 0,
			date: DEFAULT_DATE,
			time: DEFAULT_START_TIME,
			textRepresentation: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationByName: 'getDefaultConfigurationByName',
		}),
		defaultTZ() {
			return this.getDefaultConfigurationByName('defaultTimezone')?.value;
		},
		dateTimeFormat() {
			return this.dateFormat + ' ' + this.timeFormat;
		},
		defaultDateTimeFormat() {
			return DEFAULT_DATE_FORMAT + ' ' + DEFAULT_TIME_FORMAT;
		},
		selectedDatetime() {
			if (this.date && this.time) {
				let datetimeString = this.date + ' ' + this.time;
				if (this.time.length === 5) {
					datetimeString += ':00';
				}
				return this.$moment(datetimeString, this.defaultDateTimeFormat).toDate();
			} else {
				return null;
			}
		},
		dateSelected() {
			return !this.date;
		},
	},
	watch: {
		datetime: function () {
			this.init();
		},
		value: function () {
			this.init();
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			if (!this.value) {
				this.date = DEFAULT_DATE;
				this.setTime();
				this.textRepresentation = '';
				return;
			}

			let initDateTime;
			if (this.value instanceof Date) {
				initDateTime = this.value;
			} else if (typeof this.value === 'string' || this.value instanceof String) {
				// see https://stackoverflow.com/a/9436948
				initDateTime = this.defaultTZ
					? this.$moment.parseZone(this.value).tz(this.defaultTZ)
					: this.$moment.parseZone(this.value).local();
			}

			if (!this.$moment(initDateTime).isValid()) {
				// Todo: w/a for data transformation issues
				initDateTime = this.$moment(this.value).toDate();
			}

			this.date = this.$moment(initDateTime).format(DEFAULT_DATE_FORMAT);
			this.time = this.$moment(initDateTime).format(DEFAULT_TIME_FORMAT);
			this.textRepresentation = this.formatDatetime();
		},
		okHandler() {
			this.resetPicker();
			this.textRepresentation = this.formatDatetime();
			this.$emit('input', this.selectedDatetime);
			this.$emit('valueSubmitted', this.selectedDatetime);
		},
		formatDatetime() {
			return this.selectedDatetime
				? this.$moment(this.selectedDatetime).format(this.dateTimeFormat)
				: '';
		},
		clearHandler() {
			this.resetPicker();
			this.date = DEFAULT_DATE;
			this.setTime();
			this.textRepresentation = this.formatDatetime();
			this.$emit('input', null);
			this.$emit('reset', null);
		},
		setTime() {
			if (this.endDate) {
				this.time = DEFAULT_END_TIME;
				return;
			}
			this.time = DEFAULT_START_TIME;
		},
		cancelDialog() {
			this.resetPicker();
			this.display = false;
			this.init();
		},
		resetPicker() {
			this.display = false;
			this.activeTab = 0;
			if (this.$refs.timer) {
				this.$refs.timer.selectingHour = true;
			}
		},
		showTimePicker() {
			this.activeTab = 1;
		},
		openDialog() {
			if (!this.inactivate) {
				this.display = true;
			}
		},
	},
};
</script>

<style scoped>
>>> .custom-picker-title .v-picker__title {
	border-top-left-radius: 0px !important;
	border-top-right-radius: 0px !important;
}

>>> .custom-date-time-picker-tabs .v-tabs-items {
	margin-left: 0px !important;
	margin-right: 0px !important;
	padding: 20px 0px !important;
}
</style>

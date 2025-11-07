<template>
	<v-row class="fill-height">
		<v-col>
			<v-sheet height="64">
				<v-toolbar flat color="white">
					<v-btn class="mr-4" color="primary" @click="setToday">
						{{ $t('app.label.TODAY') }}
					</v-btn>
					<v-btn fab text small color="grey darken-2" @click="prev">
						<v-icon small>{{ globalIcons.joystick.left }}</v-icon>
					</v-btn>
					<v-btn fab text small color="grey darken-2" @click="next">
						<v-icon small>{{ globalIcons.joystick.right }}</v-icon>
					</v-btn>
					<v-toolbar-title v-if="$refs.calendar">
						{{ $refs.calendar.title }}
					</v-toolbar-title>

					<v-spacer />
					<div class="d-flex flex-row align-center">
						<v-menu
							ref="monthMenu"
							v-model="monthMenu"
							:close-on-content-click="false"
							:nudge-right="40"
							transition="scale-transition"
							min-width="290px"
							offset-y
						>
							<template v-slot:activator="{ on, attrs }">
								<v-btn icon v-bind="attrs" v-on="on">
									<v-icon>{{ globalIcons.label.calendarMonth }}</v-icon>
								</v-btn>
							</template>
							<v-date-picker v-model="startMonth" no-title scrollable type="month" />
						</v-menu>
					</div>
				</v-toolbar>
			</v-sheet>
			<!--:start="computedStartMonth"-->
			<v-sheet height="600">
				<v-calendar
					ref="calendar"
					v-model="focus"
					:events="events"
					color="primary"
					type="month"
					:event-color="getEventColor"
					@click:date="clickDate"
					@click:event="clickEvent"
				></v-calendar>
			</v-sheet>
		</v-col>
	</v-row>
</template>

<script>
import Formatters from '@/utils/Formatters';
import { mapGetters } from 'vuex';

export default {
	name: 'BranchCalendarComponent',
	props: {},
	data() {
		return {
			events: [],
			monthMenu: false,
			startMonth: null,
			subscription: null,
			focus: null,
			statusColors: {
				Active: 'grey darken-1',
				Rejected: 'red',
				Other: 'green',
			},
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequests: 'getChangeRequests',
			getBranches: 'getBranches',
			getChangeRequestById: 'getChangeRequestById',
		}),

		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedStartMonth: {
			get() {
				if (!this.startMonth) {
					return this.focus ? this.focus : new Date().toISOString();
				}
				return `${this.startMonth}-01`;
			},
			set(value) {
				this.startMonth = value;
			},
		},
	},
	watch: {
		startMonth: {
			handler(value) {
				this.focus = `${this.startMonth}-01`;
			},
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'versioning/refreshBranches') {
				this.fetchBranches();
				this.$refs.calendar.checkChange();
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	mounted() {
		this.fetchBranches();
	},
	methods: {
		fetchBranches() {
			this.events = [];
			let localBranches = this.getBranches;
			let eventColor;
			const format = Formatters.DATE_FORMAT;
			localBranches.forEach((el) => {
				if (el.plannedActivationDate) {
					eventColor = this.statusColors[el.status]
						? this.statusColors[el.status]
						: this.statusColors['Other'];
					this.events.push({
						name: el.name,
						hasTime: false,
						color: eventColor,
						start: this.$moment(el.plannedActivationDate).format(format),
						end: this.$moment(el.plannedActivationDate).format(format),
						branch: Object.assign({}, el),
					});
				}
			});
		},
		getEventColor(event) {
			return event.color;
		},
		setToday() {
			this.focus = '';
			this.$refs.calendar.checkChange();
		},
		prev() {
			this.$refs.calendar.prev();
		},
		next() {
			this.$refs.calendar.next();
		},
		clickDate(event) {
			this.$emit('clickDate', event.date);
		},
		clickEvent(eventData) {
			let event = eventData.event;
			this.$emit('clickEventBranch', event.branch);
		},
	},
};
</script>

<style scoped></style>

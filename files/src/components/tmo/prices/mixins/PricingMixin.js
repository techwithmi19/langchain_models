export default {
	methods: {
		getFixedOverageUnit(unit) {
			if (unit !== 'Minute' && unit !== 'Message Count') return unit;
			return `${unit}s`;
		},
	},
};

export const convertTypeToPricingType = (type) => {
	const tier = 'Tier';
	const tierPrice = 'Tier-Price';
	const tierPricing = 'Tier Pricing';
	const nonTiered = 'Non-Tiered';

	return type === tier || type === tierPrice ? tierPricing : nonTiered;
};

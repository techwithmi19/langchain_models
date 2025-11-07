import store from '../../store/store';

import GlobalLayout from './ui-configuration/global-layout';
import DashboardsLayout from './ui-configuration/dashboards-layout';
import ViewsLayout from './ui-configuration/views-layout';

import LoaderTypesConfiguration from './ui-configuration/dictionary/loader-types-configuration';

import { SUB_MODULES } from '../mixins/enums/sub-modules/subModulesEnum';

import POTConfiguration from './ui-configuration/product-offering-template/product-offering-template-forms-configuration';
import POTRelationConfiguration from './ui-configuration/product-offering-template/product-offering-template-relation-configuration';
import POTInvolvementConfiguration from './ui-configuration/product-offering-template/product-offering-template-characteristic-involvement-configuration';
import POHCConfiguration from './ui-configuration/product-offering-template/product-offering-hierarchical-category-configuration';
import POCConfiguration from './ui-configuration/product-offering-template/product-offering-characteristic-configuration';
import POResourcePoolSpecificationConfiguration from './ui-configuration/product-offering-template/product-offering-resource-pool-specification-configuration';
import TagConfiguration from './ui-configuration/tag/tag-forms-configuration';
import POConfiguration from './ui-configuration/product-offering/product-offering-forms-configuration';
import POBarringsConfiguration from './ui-configuration/product-offering/product-offering-barrings-configuration';
import POOverrideConfiguration from './ui-configuration/product-offering/product-offering-override-context-key-forms-configuration';
import PORelationOverrideConfiguration from './ui-configuration/product-offering/product-offering-relation-override-configuration';
import POCharInvolvementOverride from './ui-configuration/product-offering/product-offering-characteristic-involvement-override-configuration';
import POPConfiguration from './ui-configuration/product-offering-price/product-offering-price-forms-configuration';
import POPDetails from './ui-configuration/product-offering-price/product-offering-price-details-forms-configuration';
import POPSupplementaryConfiguration from './ui-configuration/product-offering-price/product-offering-price-supplementary-forms-configuration';
import POPChargePlanConfiguration from './ui-configuration/product-offering-price/product-offering-price-plans-forms-configuration';
import PCConfiguration from './ui-configuration/product-catalog/product-catalog-forms-configuration';
import EligibilityConfiguration from './ui-configuration/eligibility/eligibility-forms-configuration';

import DictionaryConfiguration from './ui-configuration/dictionary/dictionary-forms-configuration';
import TaxConfiguration from './ui-configuration/dictionary/tax-forms-configuration';
import VersioningConfiguration from './ui-configuration/versioning/versioning-forms-configuration';

import Settings from './ui-configuration/dictionary/settings-forms-configuration';

import BillingMapping from './ui-configuration/billing-mapping/billing-mapping-forms-configuration';

import TechnicalCategories from './ui-configuration/product-offering/product-offering-technical-category-configuration';

import ExtendedParameters from './ui-configuration/extended-parameters-configuration';

import BusinessRules from './ui-configuration/business-rule/business-rule-forms-configuration';

import Promotion from './ui-configuration/promotion/promotion-configuration';

import RatingConfiguration from './ui-configuration/billing-mapping/rating-forms-configuration';

import PriceEligibilityConditionConfiguration from './ui-configuration/product-offering-price/product-offering-price-eligibility-condition-configuration';

import Bundles from './ui-configuration/product-offering/bundle-forms-configuration';

import ProductFamily from './ui-configuration/product-family/product-family-forms-configuration';

import LoaderConfiguration from './ui-configuration/dictionary/loader-forms-configuration';

import PermissionsConfiguration from './ui-configuration/dictionary/permissions-configuration';

import ProductOfferingTemplatesGroupFormsConfiguration from './ui-configuration/product-offering-template/product-offering-templates-group-forms-configuration';
import ProductOfferingTransitionOverrideFormsConfiguration from './ui-configuration/product-offering/product-offering-transition-override-configuration';

import InstallmentDetailsFormConfiguration from './ui-configuration/product-offering-price/installment-details-form-configuration';

import ProductOfferingSubPromotionFormsConfiguration from './ui-configuration/product-offering/product-offering-sub-promotion-forms-configuration';

import BillingSupplementaryFormsConfiguration from './ui-configuration/billing-mapping/billing-supplementary-forms-configuration';

import GlobalSearchHeadersConfiguration from './ui-configuration/search/global-search-headers-configuration';

import BusinessRuleActionsFormConfiguration from './ui-configuration/business-rule/business-rule-actions-form-configuration';

import BusinessRuleStatementsFormConfiguration from './ui-configuration/business-rule/business-rule-statements-form-configuration';

import MarketingEnrichmentConfiguration from './ui-configuration/marketing-catalog/marketing-enrichment-forms-configuration';

import CharacteristicValueTechEnrichment from './ui-configuration/marketing-catalog/characteristic-value-tech-enrichment-forms-configuration';

import TangibleProductConfiguration from './ui-configuration/tangible-product/tangible-product-configuration';

import EntityTestFormsConfiguration from './ui-configuration/entity-test/entity-test-forms-configuration';

import BranchFormsConfiguration from './ui-configuration/versioning/branch-forms-configuration';

import EcaSyncFormsConfiguration from './ui-configuration/versioning/eca-sync-forms-configuration';

import PriceAlterationConfiguration from './ui-configuration/promotion/price-alteration-configuration';

import ProductSpecificationFormsConfiguration from './ui-configuration/dictionary/product-specification-forms-configuration';

import ProductCharacteristicValueFormsConfiguration from './ui-configuration/dictionary/product-characteristic-value-forms-configuration';

import AssociationFormsConfiguration from './ui-configuration/marketing-catalog/associations-forms-configuration';

import BillingReceivableGroup from './ui-configuration/billing-mapping/billing-receivable-group-forms-configuration';

import BillingPaymentPriority from './ui-configuration/billing-mapping/billing-payment-priority-forms-configuration';

import BillingContractedPointOfSupply from './ui-configuration/billing-mapping/billing-contracted-point-of-supply-forms-configuration';

import BillingAdjustmentType from './ui-configuration/billing-mapping/billing-adjustment-type-forms-configuration';

import EntityGeneric from './ui-configuration/entity-generic';

import ExtendedEntity from './ui-configuration/extended-entity/extended-entity-form-configuration';

import QuoteTesting from './ui-configuration/dictionary/quote-testing-form-configuration';

import PartnerListConfiguration from './ui-configuration/tmo/partner-list/partner-list-forms-configuration';
import MpgConfigurationList from './ui-configuration/tmo/mpg/mpg-list-forms.configuration';
import BrpsConfigurationList from './ui-configuration/tmo/brps/brps-list-forms.configuration';
import PartnerImsiRangeConfiguration from './ui-configuration/tmo/partner-list/partner-imsi-range-forms-configuration';
import SloOfferConfiguration from './ui-configuration/tmo/offering/slo-offers-forms-configuration';
import TloOfferingConfiguration from './ui-configuration/tmo/offering/tlo-offers-forms-configuration';
import PricePlanConfiguration from './ui-configuration/tmo/prices/price-plans-forms-configuration';
import RatePlanConfiguration from './ui-configuration/tmo/prices/rate-plans-forms-configuration';
import WpsFormsConfiguration from './ui-configuration/tmo/prices/wps-forms-configuration';
import AcrFormsConfiguration from './ui-configuration/tmo/rules/acr-forms-configuration';
import PartnerReportsListConfiguration from './ui-configuration/tmo/partner-list/partner-reports-configuration';
import PartnerOfferingListConfiguration from './ui-configuration/tmo/partner-list/partner-tlo-offering-forms-configuration';
import PartnerSloOfferingFormsConfiguration from '@/utils/configuration/ui-configuration/tmo/partner-list/partner-slo-offering-forms-configuration';
import ChangeRequestListConfiguration from './ui-configuration/tmo/change-request/change-request-list-forms-configuration';
import PartnerBillingFormsConfiguration from './ui-configuration/tmo/partner-list/partner-billing-tax-forms-configuration';
import PartnerTaxExemptionFormsConfiguration from './ui-configuration/tmo/partner-list/partner-tax-exemption-list-forms-configuration';
import PricePlanComponent from './ui-configuration/tmo/prices/price-plan-configuration-forms-configuration';
import MRCGLAllocationComponent from './ui-configuration/tmo/prices/mrc-gl-allocation-forms-configuration';
import ChangeRequestTreeViewConfiguration from './ui-configuration/tmo/change-request/change-request-tree-view-configuration';
import MrcComponent from './ui-configuration/tmo/prices/mrc-forms-configuration';
import SuspendComponent from './ui-configuration/tmo/prices/suspend-forms-configuration';
import AccessComponent from './ui-configuration/tmo/prices/access-forms-configuration';
import DataComponent from './ui-configuration/tmo/prices/data-forms-configuration';
import VoiceComponent from './ui-configuration/tmo/prices/voice-forms-configuration';
import SMSComponent from './ui-configuration/tmo/prices/sms-forms-configuration';
import MMSComponent from './ui-configuration/tmo/prices/mms-forms-configuration';
import IRGComponent from './ui-configuration/tmo/prices/irg-forms-configuration';
import DAVoiceComponent from './ui-configuration/tmo/prices/da-voice-forms-configuration';
import ILDVoiceComponent from './ui-configuration/tmo/prices/ild-voice-forms-configuration';
import CombinedUnit from './ui-configuration/tmo/prices/combined-units-forms-configuration';
import PartnerPricingItaSettingFormConfiguration from './ui-configuration/tmo/partner-list/partner-pricing-ita-setting-form-configuration';
import PartnerPromosAndDiscountsConfiguration from './ui-configuration/tmo/partner-list/partner-promos-and-discounts-configuration';
import OTCFeeFormsConfiguration from './ui-configuration/tmo/prices/otc-fee-forms-configuration';
import OTCExceptionsFormsConfiguration from './ui-configuration/tmo/prices/otc-exceptions-forms-configuration';

import { SLOPricePlansTableConfiguration } from '@/utils/configuration/ui-configuration/tmo/prices/slo-price-plans-table-configuration.js';
import { SLOOfferingsPricePlansTableConfiguration } from '@/utils/configuration/ui-configuration/tmo/offering/slo-offerings-price-plans-configuration';
import { environmentsActionsFormsConfiguration } from '@/utils/configuration/ui-configuration/tmo/environments-actions/environments-actions-forms-configuration';
import { userInfoFormsConfiguration } from '@/utils/configuration/ui-configuration/tmo/user-info/user-info-forms-configuration';

let embeddedConfiguration = {
	userInterface: {
		...GlobalLayout.menu,
		...DashboardsLayout.menu,
		...ViewsLayout.menu,

		...LoaderTypesConfiguration.loader,

		//TMO related config start -----------------------------------------------------------

		// Partner
		...PartnerListConfiguration.entityForms,
		...PartnerListConfiguration.entityTableHeaders,
		...MpgConfigurationList.entityTableHeaders,
		...MpgConfigurationList.entityForms,

		// BRPS
		...BrpsConfigurationList.entityTableHeaders,
		...BrpsConfigurationList.entityForms,

		...PartnerBillingFormsConfiguration.entityForms,

		...PricePlanComponent.entityForms,
		...MRCGLAllocationComponent.entityForms,
		...MrcComponent.entityForms,
		...MrcComponent.entityTableHeaders,
		...SuspendComponent.entityForms,
		...AccessComponent.entityForms,
		...DataComponent.entityForms,
		...DataComponent.entityTableHeaders,
		...VoiceComponent.entityForms,
		...VoiceComponent.entityTableHeaders,
		...SMSComponent.entityForms,
		...SMSComponent.entityTableHeaders,
		...MMSComponent.entityForms,
		...MMSComponent.entityTableHeaders,
		...IRGComponent.entityTableHeaders,
		...IRGComponent.entityForms,
		...ILDVoiceComponent.entityForms,
		...ILDVoiceComponent.entityTableHeaders,
		...CombinedUnit.entityForms,
		...DAVoiceComponent.entityForms,
		...DAVoiceComponent.entityTableHeaders,
		...OTCFeeFormsConfiguration.entityForms,
		...OTCFeeFormsConfiguration.entityTableHeaders,
		...OTCExceptionsFormsConfiguration.entityTableHeaders,

		...PartnerTaxExemptionFormsConfiguration.entityForms,
		...PartnerTaxExemptionFormsConfiguration.entityTableHeaders,

		...PartnerImsiRangeConfiguration.entityForms,
		...PartnerImsiRangeConfiguration.entityTableHeaders,

		...PartnerReportsListConfiguration.entityForms,
		...PartnerReportsListConfiguration.entityTableHeaders,

		...PartnerPricingItaSettingFormConfiguration.entityForms,
		...PartnerPricingItaSettingFormConfiguration.entityTableHeaders,

		...PartnerPromosAndDiscountsConfiguration.entityForms,
		...PartnerPromosAndDiscountsConfiguration.entityTableHeaders,

		...PartnerOfferingListConfiguration.entityTableHeaders,
		...PartnerSloOfferingFormsConfiguration.entityTableHeaders,

		//Offerings
		...SloOfferConfiguration.entityTableHeaders,
		...SloOfferConfiguration.entityForms,
		...SLOOfferingsPricePlansTableConfiguration.entityTableHeaders,

		...TloOfferingConfiguration.entityTableHeaders,
		...TloOfferingConfiguration.entityForms,

		//Pricing
		...RatePlanConfiguration.entityForms,
		...RatePlanConfiguration.entityTableHeaders,

		...PricePlanConfiguration.entityTableHeaders,
		...PricePlanConfiguration.entityForms,
		...SLOPricePlansTableConfiguration.entityTableHeaders,

		...WpsFormsConfiguration.entityForms,
		...WpsFormsConfiguration.entityTableHeaders,

		//Rules
		...AcrFormsConfiguration.entityForms,
		...AcrFormsConfiguration.entityTableHeaders,

		//change request
		...ChangeRequestListConfiguration.entityForms,
		...ChangeRequestListConfiguration.entityTableHeaders,
		...ChangeRequestTreeViewConfiguration.entityForms,
		...ChangeRequestTreeViewConfiguration.entityTableHeaders,

		// Environments Actions
		...environmentsActionsFormsConfiguration.entityTableHeaders,

		//User Info
		...userInfoFormsConfiguration.entityForms,

		//TMO related config removed ----------------------------------------------------------------------------

		//Product Offering Template
		...POTConfiguration.entityForms,
		...POTConfiguration.entityTableHeaders,
		...POTConfiguration.entityTreeHeaders,

		...POTRelationConfiguration.entityForms,
		...POTRelationConfiguration.entityTableHeaders,

		...POTInvolvementConfiguration.entityForms,
		...POTInvolvementConfiguration.entityTableHeaders,

		// Product Offering Hierarchical Category
		...POHCConfiguration.entityForms,
		...POHCConfiguration.entityTableHeaders,

		// Product Offering Characteristic
		...POCConfiguration.entityForms,
		...POCConfiguration.entityTableHeaders,
		...POCConfiguration.entityListConfiguration,

		// Product Offering Resource Pool Specification
		...POResourcePoolSpecificationConfiguration.entityForms,
		...POResourcePoolSpecificationConfiguration.entityTableHeaders,

		//Product Offering
		...POConfiguration.entityForms,
		...POConfiguration.entityTableHeaders,
		...POConfiguration.entityListConfiguration,
		...POConfiguration.entityTreeHeaders,

		...POCharInvolvementOverride.entityForms,
		...POCharInvolvementOverride.entityTableHeaders,

		// Product Offering Barrings
		...POBarringsConfiguration.entityForms,
		...POBarringsConfiguration.entityTableHeaders,

		//Product Offering Relation Override
		...POOverrideConfiguration.entityForms,
		...POOverrideConfiguration.entityTableHeaders,
		...PORelationOverrideConfiguration.entityForms,
		...PORelationOverrideConfiguration.entityTableHeaders,

		//Technical Categories
		...TechnicalCategories.entityForms,
		...TechnicalCategories.entityTableHeaders,
		...TechnicalCategories.entityListConfiguration,

		//Business Rules
		...BusinessRules.entityForms,
		...BusinessRules.entityTableHeaders,
		...BusinessRules.entityListConfiguration,
		...BusinessRuleActionsFormConfiguration.entityForms,
		...BusinessRuleActionsFormConfiguration.entityTableHeaders,
		...BusinessRuleActionsFormConfiguration.entityListConfiguration,
		...BusinessRuleStatementsFormConfiguration.entityForms,
		...BusinessRuleStatementsFormConfiguration.entityTableHeaders,
		...BusinessRuleStatementsFormConfiguration.entityListConfiguration,

		//Product Catalog
		...PCConfiguration.entityForms,
		...PCConfiguration.entityTableHeaders,
		...PCConfiguration.entityListConfiguration,

		//Product Offering Price
		...POPConfiguration.entityForms,
		...POPConfiguration.entityTableHeaders,
		...POPConfiguration.entityListConfiguration,
		...POPSupplementaryConfiguration.entityForms,
		...POPSupplementaryConfiguration.entityTableHeaders,
		...POPSupplementaryConfiguration.entityListConfiguration,
		...POPDetails.entityForms,
		...POPDetails.entityTableHeaders,
		...PriceEligibilityConditionConfiguration.entityForms,
		...PriceEligibilityConditionConfiguration.entityTableHeaders,
		...POPChargePlanConfiguration.entityForms,
		...POPChargePlanConfiguration.entityTableHeaders,
		...POPChargePlanConfiguration.entityListConfiguration,

		//Eligibility
		...EligibilityConfiguration.entityForms,
		...EligibilityConfiguration.entityTableHeaders,
		...EligibilityConfiguration.entityListConfiguration,

		//Dictionary
		...DictionaryConfiguration.entityForms,
		...DictionaryConfiguration.entityTableHeaders,

		//Tax
		...TaxConfiguration.entityForms,
		...TaxConfiguration.entityTableHeaders,

		// Tag
		...TagConfiguration.entityForms,
		...TagConfiguration.entityTableHeaders,

		//Versioning
		...VersioningConfiguration.entityForms,
		...VersioningConfiguration.entityTableHeaders,

		//Settings
		...Settings.entityForms,
		...Settings.entityTableHeaders,

		//Extended Parameters
		...ExtendedParameters.entityTableHeaders,

		//Promotion
		...Promotion.entityForms,
		...Promotion.entityTableHeaders,
		...Promotion.entityListConfiguration,

		//Price Alteration
		...PriceAlterationConfiguration.entityForms,
		...PriceAlterationConfiguration.entityTableHeaders,

		//Bundles
		...Bundles.entityForms,
		...Bundles.entityTableHeaders,
		...Bundles.entityListConfiguration,

		//Product Family
		...ProductFamily.entityForms,
		...ProductFamily.entityTableHeaders,

		//Loader
		...LoaderConfiguration.entityTableHeaders,
		...LoaderConfiguration.entityForms,

		//Permission
		...PermissionsConfiguration.entityTableHeaders,
		...PermissionsConfiguration.entityForms,

		//Upgrade & Downgrade
		...ProductOfferingTemplatesGroupFormsConfiguration.entityTableHeaders,
		...ProductOfferingTemplatesGroupFormsConfiguration.entityForms,
		...ProductOfferingTransitionOverrideFormsConfiguration.entityTableHeaders,
		...ProductOfferingTransitionOverrideFormsConfiguration.entityForms,
		...ProductOfferingTransitionOverrideFormsConfiguration.entityListConfiguration,

		//Installment Details
		...InstallmentDetailsFormConfiguration.entityTableHeaders,
		...InstallmentDetailsFormConfiguration.entityForms,
		...InstallmentDetailsFormConfiguration.entityListConfiguration,

		//Sub Promotions
		...ProductOfferingSubPromotionFormsConfiguration.entityTableHeaders,
		...ProductOfferingSubPromotionFormsConfiguration.entityListConfiguration,

		//Tangible Product
		...TangibleProductConfiguration.entityForms,
		...TangibleProductConfiguration.entityTableHeaders,

		//Search
		...GlobalSearchHeadersConfiguration.entityTableHeaders,

		//Branch Status
		...BranchFormsConfiguration.entityForms,
		...BranchFormsConfiguration.entityTableHeaders,

		//Entity Test
		...EntityTestFormsConfiguration.entityForms,
		...EntityTestFormsConfiguration.entityTableHeaders,

		//Product Specification
		...ProductSpecificationFormsConfiguration.entityForms,
		...ProductSpecificationFormsConfiguration.entityTableHeaders,

		//Product Characteristic Value
		...ProductCharacteristicValueFormsConfiguration.entityForms,
		...ProductCharacteristicValueFormsConfiguration.entityTableHeaders,

		//Entity Generic
		...EntityGeneric.entityForms,
		...EntityGeneric.entityTableHeaders,

		//Extended Entity
		...ExtendedEntity.entityForms,
		...ExtendedEntity.entityTableHeaders,

		//Quote Testing
		...QuoteTesting.entityForms,
		...QuoteTesting.entityTableHeaders,
		...QuoteTesting.entityTreeHeaders,
	},
	dictionary: {},
	environment: {},
	i18n: {},
};

let optionalSubModules = process.env.VUE_APP_OPTIONAL_SUB_MODULES;
//TODO revist
/*
if (process.env.NODE_ENV === 'production') {
	optionalSubModules = window['optionalSubModules'];
} else {
	optionalSubModules = process.env.VUE_APP_OPTIONAL_SUB_MODULES;
}*/

//Rating Catalog Configurations
// if (optionalSubModules.split(',').includes(SUB_MODULES.rating)) {
//
// 	embeddedConfiguration.userInterface = Object.assign(embeddedConfiguration.userInterface, {
// 		...ratingCatalogConfigurations,
// 	});
// }

//Billing
if (optionalSubModules.split(',').includes(SUB_MODULES.billing)) {
	embeddedConfiguration.userInterface = Object.assign(embeddedConfiguration.userInterface, {
		//Billing Main
		...BillingMapping.entityForms,
		...BillingMapping.entityTableHeaders,

		//Billing Supplementary
		...BillingSupplementaryFormsConfiguration.entityForms,
		...BillingSupplementaryFormsConfiguration.entityTableHeaders,

		//Receivable Group
		...BillingReceivableGroup.entityForms,
		...BillingReceivableGroup.entityTableHeaders,

		//Payment Priority
		...BillingPaymentPriority.entityForms,
		...BillingPaymentPriority.entityTableHeaders,

		//Contracted Point Of Supply
		...BillingContractedPointOfSupply.entityForms,
		...BillingContractedPointOfSupply.entityTableHeaders,

		//Adjustment Type
		...BillingAdjustmentType.entityForms,
		...BillingAdjustmentType.entityTableHeaders,

		//Eca Sync
		...EcaSyncFormsConfiguration.entityForms,
		...EcaSyncFormsConfiguration.entityTableHeaders,

		//Legacy Rating
		...RatingConfiguration.entityForms,
		...RatingConfiguration.entityTableHeaders,
		...RatingConfiguration.entityListConfiguration,
	});
}

//Marketing
//Marketing Enrichment
if (optionalSubModules.split(',').includes(SUB_MODULES.marketing)) {
	embeddedConfiguration.userInterface = Object.assign(embeddedConfiguration.userInterface, {
		...MarketingEnrichmentConfiguration.entityForms,
		...MarketingEnrichmentConfiguration.entityTableHeaders,

		...CharacteristicValueTechEnrichment.entityForms,
		...CharacteristicValueTechEnrichment.entityTableHeaders,

		//Associations
		...AssociationFormsConfiguration.entityForms,
		...AssociationFormsConfiguration.entityTableHeaders,
	});
}

export const ConfigurationFactory = {
	get: (name, type) => {
		if (store.getters['config/getConfiguration'](name)) {
			return store.getters['config/getConfiguration'](name);
		} else {
			if (type === 'ui') {
				return embeddedConfiguration.userInterface[name];
			} else if (type === 'dictionary') {
				return embeddedConfiguration.dictionary[name];
			} else if (type === 'i18n') {
				return embeddedConfiguration.dictionary[name];
			} else {
				return null;
			}
		}
	},
	getEmbedded: (name, type) => {
		if (type === 'ui') {
			return embeddedConfiguration.userInterface[name];
		} else if (type === 'dictionary') {
			return embeddedConfiguration.dictionary[name];
		} else if (type === 'i18n') {
			return embeddedConfiguration.dictionary[name];
		} else {
			return null;
		}
	},
	getAllEmbedded: (type) => {
		if (type === 'ui') {
			return embeddedConfiguration.userInterface;
		} else if (type === 'dictionary') {
			return embeddedConfiguration.dictionary;
		} else if (type === 'i18n') {
			return embeddedConfiguration.dictionary;
		} else {
			return null;
		}
	},
	getRemote: (name) => {
		return store.getters['config/getConfiguration'](name);
	},
	getAllRemote: (type) => {
		if (type) {
			return store.getters['config/getEntireConfiguration'].filter((el) => el.type === type);
		} else {
			return store.getters['config/getEntireConfiguration'];
		}
	},
};

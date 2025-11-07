import { SUB_MODULES } from '../mixins/enums/sub-modules/subModulesEnum';

import JiraLinkRepository from '@/utils/repository/other/jiraLinkRepository';

import ProductOfferingTemplate from './catalog/template/productOfferingTemplateRepository';
import ProductOfferingByCharValueRepository from './catalog/offering/productOfferingByCharValueRepostiory';
import ProductOfferingTemplateProductOffering from './catalog/template/productOfferingTemplateProductOfferingRepository';
import ProductOfferingTemplateTangibleProduct from './catalog/tangible-product/productOfferingTemplateTangibleProductRepository';
import {
	ProductOfferingHierarchicalCategoryOfferingRelationRepo,
	ProductOfferingHierarchicalCategoryOfferingRelationRootRepo,
} from './catalog/template/productOfferingHierarchicalCategoryOfferingRelationRepository';
import ProductOfferingTLO from './catalog/offering/productOfferingTLORepostiory';
import CatalogValidationRepository from './catalog/validation/catalogValidationRepository';
import {
	ProductCatalogAllPromotionsRepo,
	ProductCatalogCharacteristicInvolvementRepo,
	ProductCatalogProdOfferingsRepo,
	ProductCatalogSubCharacteristicInvolvementRepo,
	ProductCatalogSubOfferingsListRepo,
	ProductCatalogTargetPromotionsRepo,
} from './catalog/product-catalog/productCatalogRepositories';
import ProductOfferingSubPriceKey from './catalog/offering/productOfferingSubPriceKeyRepository';
import TagGroup from './catalog/tag/tagGroupRepository';
import Tag from './catalog/tag/tagRepository';
import Branch from './catalog/versioning/branchRepository';
import ChangeRequest from './catalog/versioning/changeRequestRepository';
import BranchDistributionStatusRepository from './catalog/versioning/branchDistributionStatusRepository';
import DefaultConfiguration from './catalog/settings/defaultConfiguration';
import Configuration from './catalog/settings/configuration';
import Localization from './catalog/settings/localization';
import Tree from './catalog/structure/treeRepository';
import Graph from './catalog/structure/graphRepository';
import OverrideContextKey from './catalog/offering/overrideContextKeyRepostiory';
import ProductOfferingRelationOverride from './catalog/offering/productOfferingRelationOverrideRepository';
import ProductOfferingEffectiveUpDownGrades from './catalog/offering/productOfferingEffectiveUpDowngradesRepository';
import OverrideContextKeySubRelationOverride from './catalog/offering/overrideContextKeySubRelationOverrideRepository';
import ProdOfferTechCatParentToProdOfferRepository from './catalog/offering/prodOfferTechCatParentToProdOfferRepository';
import BusinessRuleActionsRepository from './catalog/rule/businessRuleActionsRepository';

import { PromotionPromotionToGroupRepo } from './catalog/promo/promotionRepostiory';
import PromotionGroupSubPromotionToPromotionGroupRepository from './catalog/promo/promotionGroupSubPromotionToGroupRepository';

import Dictionary from './catalog/dictionary/general/dictionary';
import RatingPlanOfRatingPlanType from './catalog/rating/ratingPlanOfRatingPlanType';

import ExportImportRepository from './catalog/export-import/exportImportRepository';

import SoftBundledOfferingComponentOfBundledOffering from './catalog/bundle/softBundledOfferingComponentOfBundledOffering';
import ProdCatFromBundledOffer from './catalog/bundle/prodCatFromBundledOffer';

import { LoaderPORepository } from './catalog/settings/loaderPORepository';
import { LoaderPOPriceRepository } from './catalog/settings/loaderPOPriceRepository';
import { LoaderPricePlanRepository } from './catalog/settings/loaderPricePlanRepository';
import { LoaderOTCPricePlanRepository } from './catalog/settings/loaderOTCPricePlanRepository';

import { LoaderProductCharacteristicSpecificationRepository } from './catalog/settings/loaderProductCharacteristicSpecificationRepository';
import { LoaderProductSpecificationRepository } from './catalog/settings/loaderProductSpecificationRepository';
import { LoaderProductSpecificationCharUseRepository } from './catalog/settings/loaderProductSpecificationCharUseRepository';

import LoaderJobRepository from './catalog/settings/loaderJobRepository';
import { LoaderTOMSPromotionRepository } from './catalog/settings/loaderTOMSPromotionRepository';
import { LoaderPromotionRepository } from './catalog/settings/loaderPromotionRepository';
import { LoaderPromotionPriceAlterationRepository } from './catalog/settings/loaderPromotionPriceAlterationRepository';
import { LoaderTangibleProductRepository } from './catalog/settings/loaderTangibleProduct';
import { LoaderCompositeRepo } from './catalog/settings/loaderCompositeRepository';
import { LoaderExtendedRepository } from './catalog/settings/loaderExtendedRepository';

import PermissionConfiguration from './security/permissionConfiguration';

import PermissionTypesConfiguration from './security/permissionTypesConfiguration';
import scimUsers from '@/utils/repository/security/scimUsers';

import ProductOfferingTemplateToBillingSpecRootRepository from './catalog/template/productOfferingTemplateToBillingSpecRootRepository';

import LocaleConfiguration from './catalog/settings/localeConfiguration';

import CurrencyToInvoicingCompanyRepository from './catalog/dictionary/currencyToInvoicingCompanyRepository';

import PromotionGroupLeavesRepository from './catalog/promo/promotionGroupLeavesRepository';
import PromotionGroupRootRepository from './catalog/promo/promotionGroupRootRepository';

import BillingEnrichmentRepository from './catalog/versioning/billingEnrichmentRepository';
import { MarketingEnrichmentSpecEnrichmentContainerRepo } from './catalog/marketing-enrichment/marketingEnrichmentSpecRepostiory';
import MEnrichmentContainer from './catalog/marketing-enrichment/marketingEnrichmentContainer';
import ProductOfferingToTangibleProductRepository from './catalog/tangible-product/productOfferingToTangibleProductRepository';

import ProductOfferingAllPromotionsRepository from './catalog/offering/productOfferingAllPromotionsRepository';

import TechnicalCategoryAllPromotionsRepository from './catalog/offering/technicalCategoryAllPromotionsRepository';

import EntityTestRepository from './catalog/entity-test/entityTestRepository';

import EntityRepository from './catalog/entity/entityRepository';

import DynamicRoot, {
	DynamicRootEntityRepository,
} from './catalog/common/dynamicRootEntityRepository';
import DynamicNested, {
	DynamicNestedEntityRepository,
} from './catalog/common/dynamicNestedEntityRepository';

import EcaSyncSessionRepository from './integration/eca/ecaSyncSessionRepository';
import EcaSyncSessionLogsRepository from './integration/eca/ecaSyncSessionLogsRepository';

import PromotionPatternNonParentRepository from './catalog/promo/promotionPatternNonParentRepository';

import ProductOfferingHierarchicalCategoryTargetPromotionsRepository from './catalog/template/productOfferingHierarchicalCategoryTargetPromotionsRepository';

import ProductOfferingTechnicalCategoryTargetPromotionsRepository from './catalog/offering/productOfferingTechnicalCategoryTargetPromotionsRepository';

import ProductOfferingTargetPromotionsRepository from './catalog/offering/productOfferingTargetPromotionsRepository';

import EligibilityConditionPromotionsRepository from './catalog/eligibility/eligibilityConditionPromotionsRepository';

import RTCatalogIntegrationEntitiesRepository from './integration/rt/RTCatalogIntegrationEntitiesRepository';

import ProductOfferingAwardPromotionsRepository from './catalog/offering/productOfferingAwardPromotionsRepository';
import AssociationEffectiveRepository from './catalog/marketing-enrichment/associationEffectiveRepository';

import LoaderConfigMarketingSpecRepository from './catalog/settings/loaderConfigMarketingSpecRepository';
import { LoaderMarketingSpecRepository } from './catalog/settings/loaderMarketingSpecRepository';
import { LoaderAssociationRepo } from './catalog/settings/loaderAssociationRepository';

import MasterRevisionRepository from './catalog/versioning/masterRevisionRepository';
import VerAuditLogRepository from './catalog/versioning/verAuditLogRepository';
import EntityTypeListRepository from './catalog/versioning/entityTypeListRepository';

import { CharacteristicValueTechEnrichmentReferenceRepo } from './catalog/marketing-enrichment/characteristicValueTechEnrichmentRepository';

import { RebaseRepo } from '@/utils/repository/catalog/rebase/rebaseRepository';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { ProductOfferingPricesPromotionsRepo } from '@/utils/repository/catalog/business/productOfferingPricesPromotionsRepository';
import BranchRepository from '@/utils/repository/catalog/versioning/branchRepository';
import SuspendFeeRepository from './tmo/pricing/suspendFeeRepository';
import PartnerAccountRepository from './tmo/partner/partnerAccountRepository';
import MpgListRepository from './tmo/mpg/mpgListRepository';
import BrpsListRepository from './tmo/brps/brpsListRepository';
import MpgDictionariesRepository from './tmo/mpg/mpgDictionariesRepository';
import SecondLevelOfferingRepository from './tmo/offering/secondLevelOfferingRepository';
import WholesalePriceRepository from './tmo/pricing/wholesalePriceRepository';
import PromotionListRepository from './tmo/pricing/promotionListRepository';
import RatePlanRepository from './tmo/pricing/ratePlanRepository';
import PricePlanListRepository from './tmo/pricing/pricePlanListRepository';
import TopLevelOfferingRepository from './tmo/offering/topLevelOfferingRepository';
import AutoConfigurationRuleRepository from './tmo/rules/autoConfigurationRuleRepository';
import PartnerOfferingRepository from './tmo/partner/partnerOfferingRepository';
import ChangeRequestRepository from './tmo/change-request/changeRequestRepository';
import ChangeRequestActionsRepository from './tmo/change-request/changeRequestActionsRepository';
import PreferredLanguageRepository from './tmo/change-request/preferredLanguageRepository';
import PartnerCategoryRepository from './tmo/change-request/partnerCategoryRepository';
import LinkToDemoPartnerRepository from './tmo/change-request/linkToDemoPartnerRepository';
import TloTemplateRepository from './tmo/change-request/tloTemplateRepository';
import SimBankOfferIdRepository from './tmo/change-request/simBankOfferIdRepository';
import BanOfferIdRepository from './tmo/change-request/banOfferIdRepository';
import ChangeRequestCodeTaxCategory from './tmo/change-request/changeRequestCodeTaxCategoryRepository';
import ChangeRequestCategoryRepository from './tmo/change-request/changeRequestCategoryRepository';
import ChangeRequestBillingProductFamilyRepository from './tmo/change-request/changeRequestBillingProductFamilyRepository';
import PricePlanCategoryRepository from './tmo/change-request/pricePlanCategoryRepository';
import AggregationLevelRepository from './tmo/change-request/aggregationLevelRepository';
import topLevelOfferingTemplateRepository from '@/utils/repository/tmo/offering/topLevelOfferingTemplateRepository';
import SecondLevelOfferingTemplateRepository from '@/utils/repository/tmo/offering/secondLevelOfferingTemplateRepository';
import PaymentDueDaysRepository from '@/utils/repository/tmo/change-request/paymentDueDaysRepository';
import PartnerFolderNamesRepository from '@/utils/repository/tmo/change-request/partnerFolderNamesRepository';
import StatesRepository from '@/utils/repository/tmo/change-request/statesRepository';
import AttachmentRepository from '@/utils/repository/tmo/change-request/attachmentRepository';
import countriesRepository from '@/utils/repository/tmo/change-request/countriesRepository';
import EventClassRepository from './tmo/change-request/eventClassRepository';
import CostBandRepository from './tmo/change-request/costBandRepository';
import ChangeRequestDebugRepository from './tmo/change-request/ChangeRequestDebug';
import ChangeRequestReportListRepository from './tmo/change-request/changeRequestReportsList';
import OfferingCategoryRepository from './tmo/change-request/offeringCategoryRepository';
import ChangeRequestValidateRepository from './tmo/change-request/changeRequestValidateRepository';
import { DynamicTMOEntityRepository } from '@/utils/repository/catalog/common/dynamicTMOEntityRepository';
import TloCategoryRepository from './tmo/change-request/tloCategoryRepository';
import DefaultImsiRangeRepository from './tmo/change-request/defaultIMSIRangeRepository';
import CostBandOffNetRepository from './tmo/change-request/costBandOffNetRepository';
import SloPricePlanRepository from '@/utils/repository/tmo/pricing/sloPricePlanRepository';
import IldVoiceRepository from '@/utils/repository/tmo/pricing/ildVoiceRepository';
import IldVoiceCountriesRepository from '@/utils/repository/tmo/pricing/ildVoiceCountriesRepository';
import IldVoiceOnNetEventClassRepository from '@/utils/repository/tmo/pricing/ildVoiceOnNetEventClassRepository';
import IldVoiceOffNetEventClassRepository from '@/utils/repository/tmo/pricing/ildVoiceOffNetEventClassRepository';
import IldVoiceCostingRulesRepository from '@/utils/repository/tmo/pricing/ildVoiceCostingRulesRepository';
import DormancyPricingTypeRepository from './tmo/change-request/dormancyPricingType';
import DefaultPredefinedSloListRepository from './tmo/change-request/defaultPredefinedSloListRepository';

import UserRepository from '@/utils/repository/tmo/security/userRepository';
import SystemInfoRepository from '@/utils/repository/tmo/security/systemInfoRepository';
import SLOPricingTypesRepository from '@/utils/repository/tmo/change-request/sloPricingTypesRepository';
import PartnerSLOfferingRepository from '@/utils/repository/tmo/partner/partnerSLOfferingRepository';
import onNetEventClassRepository from './tmo/change-request/onNetEventClassRepository';
import offNetEventClassRepository from './tmo/change-request/offNetEventClassRepository';
import IntlCountriesDefaultRepository from './tmo/change-request/intlCountriesDefaultRepository';
import CostingRuleRepository from './tmo/change-request/costingRuleRepository';
import ChargeUOMRepository from './tmo/change-request/chargeUOMRepository';
import EnvironmentsActionsRepository from '@/utils/repository/tmo/environments-actions/environmentsActionsRepository';
import PartnerCamelSloRepository from '@/utils/repository/tmo/partner/partnerCamelSloRepository';
import PartnerPrintRepository from '@/utils/repository/tmo/partner/partnerPrintRepository';
import ItaImsiRangesRepository from '@/utils/repository/tmo/pricing/itaImsiRangesRespoitory';
import PartnerTaxExemptionRepository from '@/utils/repository/tmo/partner/partnerTaxExemptionRepository';
import PromotionTypeRepository from './tmo/change-request/promotionTypeRepository';
import PromotionStatusRepository from './tmo/change-request/promotionStatusRepository';
import PromotionDurationRepository from './tmo/change-request/promotionDurationRepository';
import PriorityNumberRepository from './tmo/change-request/priorityNumberRepository';
import PriorityNumberOtcRepository from './tmo/change-request/priorityNumberOtcRepository';
import PeriodTypeRepository from './tmo/change-request/periodTypeRepository';
import PromoPriceAlterationRepository from './tmo/change-request/promoPriceAlterationRepository';
import PromotionAttributeRepository from './tmo/change-request/promotionAttributeRepository';
import PromotionUOMRepository from './tmo/change-request/promotionUOMRepository';
import PromotionRepository from '@/utils/repository/promotion/promotionRepository';
import otcFeeRepository from '@/utils/repository/tmo/pricing/otcFeeRepository';
import IrgPricingRepository from '@/utils/repository/tmo/pricing/irgPricingRepository';
import OTCFeeNamesRepository from '@/utils/repository/tmo/change-request/OTCFeeNamesRepository';
import OTCChargeFeeNamesRepository from '@/utils/repository/tmo/change-request/OTCChargeFeeNamesRepository';
import OTCGLMappingRepository from '@/utils/repository/tmo/change-request/OTCGLMappingRepository';
import OTCVoiceEnabledCodesRepository from '@/utils/repository/tmo/change-request/OTCVoiceEnabledCodesRepository';
import OTCDataEnabledCodesRepository from '@/utils/repository/tmo/change-request/OTCDataEnabledCodesRepository';
import OTCListRepository from '@/utils/repository/tmo/change-request/OTCListRepository';
import ChangeRequestEntityExportRepository from '@/utils/repository/tmo/change-request/changeRequestEntityExportRepository';
import PricingSchemaRepository from '@/utils/repository/tmo/pricing/pricingSchemaRepository';
import StandardRatesRepository from '@/utils/repository/tmo/pricing/standardRatesRepository';
import CustomCcpcCodesRepository from '@/utils/repository/tmo/change-request/customCcpcCodesRepository';

function _generateRepositories() {
	let result = {};
	let types = TypeMetaFactory.getAllTypes();
	for (let key of Object.keys(types)) {
		result = {
			...result,
			...getRepositoryByType(key, types[key]),
		};
	}

	return result;
}
function getRepositoryByType(typeName, typeBody) {
	let result = {};
	let type = typeBody ? typeBody : TypeMetaFactory.getMeta(typeName);
	let repoName = type.repository ?? `repo${typeName}`;
	if (type.resource) {
		if (type.subResource) {
			let constructorPayload = {
				resource: type.resource,
				subResource: type.subResource,
			};

			if (type.createEditResource) {
				constructorPayload['createEditResource'] = type.createEditResource;
			}

			result[repoName] = new DynamicTMOEntityRepository(constructorPayload);
		} else {
			let constructorPayload = {
				resource: type.resource,
			};

			if (type.copyResource) {
				constructorPayload['copyResource'] = type.copyResource;
			}
			if (type.permanentFilter) {
				constructorPayload['permanentFilter'] = type.permanentFilter;
			}

			result[repoName] = new DynamicRootEntityRepository(constructorPayload);
		}
	} else if (type.nonVersionResource) {
		result[repoName] = new DynamicNonVersionRootEntityRepository({
			resource: type.nonVersionResource,
		});
	}

	return result;
}

export let repositories = {
	..._generateRepositories(),
	//TMO specific start ------------------------------------------------------------
	//Partner
	repoPartnerAccount: PartnerAccountRepository,
	repoPartnerOffering: PartnerOfferingRepository,
	repoPartnerSLOffering: PartnerSLOfferingRepository,
	repoPartnerCamelSlo: PartnerCamelSloRepository,
	repoPartnerPrint: PartnerPrintRepository,
	repoPartnerTaxExemption: PartnerTaxExemptionRepository,
	repoOTCList: OTCListRepository,

	// offerings
	repoSecondLevelOffering: SecondLevelOfferingRepository,
	repoOfferingCategory: OfferingCategoryRepository,
	repoTopLevelOffering: TopLevelOfferingRepository,
	repoTopLevelOfferingTemplate: topLevelOfferingTemplateRepository,
	repoSecondLevelOfferingTemplate: SecondLevelOfferingTemplateRepository,
	repoTopLevelOfferingCategory: TloCategoryRepository,
	//prices
	repoWholesalePrice: PromotionListRepository,
	repoPricePlanList: PricePlanListRepository,
	repoRatePlan: RatePlanRepository,
	repoSloPricePlan: SloPricePlanRepository,
	repoIldVoice: IldVoiceRepository,
	repoIldVoiceCountries: IldVoiceCountriesRepository,
	repoIldCostingRules: IldVoiceCostingRulesRepository,
	repoIldVoiceOffNetEventClass: IldVoiceOffNetEventClassRepository,
	repoIldVoiceOnNetEventClass: IldVoiceOnNetEventClassRepository,
	repoitaImsiRangesDetails: ItaImsiRangesRepository,
	repoOTCFeeNames: OTCFeeNamesRepository,
	repoOTCChargeFeeNames: OTCChargeFeeNamesRepository,
	repoOTCGLMapping: OTCGLMappingRepository,
	repoOTCVoiceEnabledCodesRepository: OTCVoiceEnabledCodesRepository,
	repoOTCDataEnabledCodesRepository: OTCDataEnabledCodesRepository,
	repoStandardRates: StandardRatesRepository,
	repoPriorityNumOtc: PriorityNumberOtcRepository,
	repoIrgPricing: IrgPricingRepository,

	//mpg
	repoMpgList: MpgListRepository,
	repoMpgDictionaries: MpgDictionariesRepository,

	//brps
	repoBrpsList: BrpsListRepository,

	// suspedFee
	repoSuspendFee: SuspendFeeRepository,
	repoAggregationLevel: AggregationLevelRepository,
	//rules
	repoAutoConfigurationRule: AutoConfigurationRuleRepository,
	repoPromotion: PromotionRepository,
	repoOtcFee: otcFeeRepository,

	//promos and discounts
	repoPromoType: PromotionTypeRepository,
	repoPromoStatus: PromotionStatusRepository,
	repoPriorityNum: PriorityNumberRepository,
	repoPeriodType: PeriodTypeRepository,
	repoPromoDuraion: PromotionDurationRepository,
	repoAttribute: PromotionAttributeRepository,
	repoPromoUOM: PromotionUOMRepository,
	repoPriceAlteraion: PromoPriceAlterationRepository,
	//change-request
	repoChangeRequest: ChangeRequestRepository,
	repoChangeRequestActions: ChangeRequestActionsRepository,
	repoPreferredLanguage: PreferredLanguageRepository,
	repoPartnerCategory: PartnerCategoryRepository,
	repoLinkToDemoPartner: LinkToDemoPartnerRepository,
	repoTloTemplate: TloTemplateRepository,
	repoSimBankOfferId: SimBankOfferIdRepository,
	repoCompatibleBanOfferId: BanOfferIdRepository,
	repoPaymentDueDays: PaymentDueDaysRepository,
	repoPartnerFolderNames: PartnerFolderNamesRepository,
	repoStates: StatesRepository,
	repoCountries: countriesRepository,
	repoAttachment: AttachmentRepository,
	repoChangeRequestCodeTaxCategory: ChangeRequestCodeTaxCategory,
	repoChangeRequestCategory: ChangeRequestCategoryRepository,
	repoChangeRequestBillingProductFamily: ChangeRequestBillingProductFamilyRepository,
	repoPricePlanCategory: PricePlanCategoryRepository,
	repoEventClass: EventClassRepository,
	repoCostBand: CostBandRepository,
	repoOnNetEventClass: onNetEventClassRepository,
	repoOffNetEventClass: offNetEventClassRepository,
	repoChangeRequestDebug: ChangeRequestDebugRepository,
	repoChangeRequestReportList: ChangeRequestReportListRepository,
	repoChangeRequestValidate: ChangeRequestValidateRepository,
	repoDefaultImsiRange: DefaultImsiRangeRepository,
	repoDefaultPredefinedSloList: DefaultPredefinedSloListRepository,
	repoCostOffNetBand: CostBandOffNetRepository,
	repoSLOPricingType: SLOPricingTypesRepository,
	repoChargeUOM: ChargeUOMRepository,
	repoCostingRule: CostingRuleRepository,
	repoIntlCountriesDefault: IntlCountriesDefaultRepository,
	repoDormancyPricingType: DormancyPricingTypeRepository,
	repoPricingSchema: PricingSchemaRepository,
	repoEntityExport: ChangeRequestEntityExportRepository,
	repoCcpcCodes: CustomCcpcCodesRepository,

	//environments actions
	environmentsActions: EnvironmentsActionsRepository,
	//TMO Specific ends --------------------------------------------------------------

	//Versioning
	repoBranch: Branch,
	//repoChangeRequest: ChangeRequest,
	repoMasterRevision: MasterRevisionRepository,
	repoRebase: RebaseRepo,
	repoVerAuditLog: VerAuditLogRepository,
	repoCatalogValidation: CatalogValidationRepository,

	repoProductOfferingTemplate: ProductOfferingTemplate,
	repoProductOfferingTemplateProductOffering: ProductOfferingTemplateProductOffering,
	repoProductOfferingTemplateTangibleProduct: ProductOfferingTemplateTangibleProduct,
	repoProductOfferingHierarchicalCategoryOfferingRelation:
		ProductOfferingHierarchicalCategoryOfferingRelationRepo,
	repoProductOfferingHierarchicalCategoryOfferingRelationRoot:
		ProductOfferingHierarchicalCategoryOfferingRelationRootRepo,

	// Catalog
	repoProductCatalogSubProdCatProdOffer: ProductCatalogProdOfferingsRepo,
	repoProductCatalogSubOfferingsList: ProductCatalogSubOfferingsListRepo,
	repoProductCatalogSubCharacteristicInvolvement: ProductCatalogSubCharacteristicInvolvementRepo,
	repoProductCatalogCharacteristicInvolvement: ProductCatalogCharacteristicInvolvementRepo,

	repoProductOfferingTLO: ProductOfferingTLO,
	repoProductOfferingSubPriceKey: ProductOfferingSubPriceKey,

	repoTagGroup: TagGroup,
	repoTag: Tag,
	repoDistributionStatus: BranchDistributionStatusRepository,
	repoConfiguration: Configuration,
	repoDefaultConfiguration: DefaultConfiguration,
	repoLocalization: Localization,
	repoTree: Tree,
	repoGraph: Graph,
	repoOverrideContextKey: OverrideContextKey,
	repoOverrideContextKeySubRelationOverride: OverrideContextKeySubRelationOverride,
	repoProdOfferingRelationOverride: ProductOfferingRelationOverride,
	repoProductOfferingEffectiveUpDownGrades: ProductOfferingEffectiveUpDownGrades,

	repoProdOfferTechCatParentToProdOfferRepository: ProdOfferTechCatParentToProdOfferRepository,

	// Business Rules
	repoBusinessPolicyAction: BusinessRuleActionsRepository,

	// Promotion
	repoPromotionPromotionToPromotionGroup: PromotionPromotionToGroupRepo,
	repoPromotionPatternNonParent: PromotionPatternNonParentRepository,

	// Dictionary
	repoDictionary: Dictionary,

	// User
	repoUser: UserRepository,

	// System info
	systemInfo: SystemInfoRepository,

	//Export Import
	repoExportImportRepository: ExportImportRepository,

	//Bundle
	repoSoftBundledOfferingComponentOfBundledOffering: SoftBundledOfferingComponentOfBundledOffering,
	repoSoftBundledOfferingToProdCat: ProdCatFromBundledOffer,

	//Loader
	repoLoaderPORepository: LoaderPORepository,
	repoLoaderPOPriceRepository: LoaderPOPriceRepository,
	repoLoaderPricePlanRepository: LoaderPricePlanRepository,
	repoLoaderOTCPricePlanRepository: LoaderOTCPricePlanRepository,
	repoLoaderProductCharacteristicSpecification: LoaderProductCharacteristicSpecificationRepository,
	repoLoaderProductSpecification: LoaderProductSpecificationRepository,
	repoLoaderProductSpecificationCharUse: LoaderProductSpecificationCharUseRepository,
	repoLoaderJobRepository: LoaderJobRepository,
	repoLoaderTOMSPromotionRepository: LoaderTOMSPromotionRepository,
	repoLoaderPromotionRepository: LoaderPromotionRepository,
	repoLoaderPromotionPriceAlterationRepository: LoaderPromotionPriceAlterationRepository,
	repoLoaderAssociationRepository: LoaderAssociationRepo,
	repoLoaderTangibleProductRepository: LoaderTangibleProductRepository,
	repoLoaderComposite: LoaderCompositeRepo,
	repoExtendedLoader: LoaderExtendedRepository,

	//Permission
	repoConfigurationPermissions: PermissionConfiguration,
	repoConfigurationPermissionTypes: PermissionTypesConfiguration,
	repoScimUsers: scimUsers,

	//Product Offering Template to Billing Specification
	repoProductOfferingTemplateToBillingSpecificationRoot:
		ProductOfferingTemplateToBillingSpecRootRepository,

	//Locale Configuration
	repoLocaleConfiguration: LocaleConfiguration,

	//Promotion Group
	repoPromotionGroupLeavesRepository: PromotionGroupLeavesRepository,
	repoPromotionGroupRootRepository: PromotionGroupRootRepository,
	repoPromotionGroupSubPromotionToPromotionGroup:
		PromotionGroupSubPromotionToPromotionGroupRepository,

	//Tangible Product
	repoProductOfferingToTangibleProduct: ProductOfferingToTangibleProductRepository,

	//All Promotions Filters
	repoPoAllPromotions: ProductOfferingAllPromotionsRepository,
	repoPcAllPromotions: ProductCatalogAllPromotionsRepo,
	repoTcAllPromotions: TechnicalCategoryAllPromotionsRepository,

	//Promotion Award
	repoProductOfferingAwardPromotions: ProductOfferingAwardPromotionsRepository,

	//Entity
	repoEntity: EntityRepository,

	//Entity Test
	repoEntityTest: EntityTestRepository,

	//Dynamic
	dynamicRoot: DynamicRoot,
	dynamicNested: DynamicNested,

	//Eca
	repoEcaSyncSession: EcaSyncSessionRepository,
	repoEcaSyncSessionLogs: EcaSyncSessionLogsRepository,

	//Promotions Target Sub
	repoPcTargetPromotions: ProductCatalogTargetPromotionsRepo,
	repoHcTargetPromotions: ProductOfferingHierarchicalCategoryTargetPromotionsRepository,
	repoTcTargetPromotions: ProductOfferingTechnicalCategoryTargetPromotionsRepository,
	repoPoTargetPromotions: ProductOfferingTargetPromotionsRepository,

	//Eligibility Promotions
	repoEligibilityConditionPromotions: EligibilityConditionPromotionsRepository,

	//find offering by char value
	repoProductOfferingByCharValue: ProductOfferingByCharValueRepository,

	//Integration
	repoRtCatalogIntegrationEntities: RTCatalogIntegrationEntitiesRepository,

	repoEntityTypeList: EntityTypeListRepository,

	//Business
	repoProductOfferingPricesPromotions: ProductOfferingPricesPromotionsRepo,

	//Other
	repoJiraLink: JiraLinkRepository,
};

let optionalSubModules = process.env.VUE_APP_OPTIONAL_SUB_MODULES;

//Billing.   Temporary load all billing repositories due broken main forms
if (optionalSubModules.split(',').includes(SUB_MODULES.billing)) {
	repositories = {
		...repositories,

		//Billing Supplementary
		repoCurrencyToInvoicingCompany: CurrencyToInvoicingCompanyRepository,

		//Billing Enrichment
		repoBillingEnrichment: BillingEnrichmentRepository,

		//Rating (Legacy)
		repoRatingPlanOfRatingPlanType: RatingPlanOfRatingPlanType,
	};
}

//Marketing
if (optionalSubModules.split(',').includes(SUB_MODULES.marketing)) {
	repositories = {
		...repositories,
		// Marketing Enrichment:
		repoMarketingEnrichmentContainer: MEnrichmentContainer,
		repoMarketingEnrichmentSpecEnrichmentContainer: MarketingEnrichmentSpecEnrichmentContainerRepo,

		// Characteristics Value DC Enrichment
		repoMarketingEnrichmentCharacteristicValueTechEnrichmentReference:
			CharacteristicValueTechEnrichmentReferenceRepo,

		// Loaders (Not Legacy, Do not Delete it by mistake!)
		repoLoaderConfigMarketingSpec: LoaderConfigMarketingSpecRepository,
		repoLoaderMarketingSpec: LoaderMarketingSpecRepository,

		// Association
		repoAssociationEffective: AssociationEffectiveRepository,
	};
}

export const RepositoryFactory = {
	get: (name) => repositories[name],
	getAll: () => repositories,
	addRepositoryByType: (typeName) => {
		repositories = {
			...getRepositoryByType(typeName),
			...repositories,
		};
	},
};

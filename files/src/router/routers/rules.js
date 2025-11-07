import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'business-rules',
		name: 'business-rules',
		meta: {
			titleLocalizationKey: 'app.tab.BUSINESS_RULES',
			helpPage: '03__Business_Rules/business-rules',
		},
		component: () => import('../../components/business-rule/BusinessRuleListComponent.vue'),
	},
	{
		path: 'rule-actions',
		name: 'rule-actions',
		meta: {
			titleLocalizationKey: 'app.tab.ACTIONS',
			helpPage: '03__Business_Rules/2__Business_Policy_Actions/business-rules-actions',
		},
		component: () => import('../../components/business-rule/BusinessRuleActionListsComponent.vue'),
	},
	{
		path: 'rule-action-messages',
		name: 'rule-action-messages',
		props: {
			entityType: 'BusinessPolicyActionMessage',
			disableRouterLink: false,
		},
		meta: {
			titleLocalizationKey: 'app.tab.ACTION_MESSAGES',
			helpPage:
				'03__Business_Rules/3__Business_Policy_Action_Messages/business-rules-action-messages',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'rule-conditions',
		name: 'rule-conditions',
		props: {
			entityType: 'BusinessPolicyCondition',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.CONDITIONS',
			helpPage: '03__Business_Rules/4__Business_Policy_Conditions/business-rules-conditions',
		},
		component: () => import('../../components/business-rule/BusinessRuleConditionListComponent'),
	},
	{
		path: 'rule-statements',
		name: 'rule-statements',
		meta: {
			titleLocalizationKey: 'app.tab.STATEMENTS',
			helpPage: '03__Business_Rules/5__Business_Policy_Statements/business-rules-statements',
		},
		component: () =>
			import('../../components/business-rule/BusinessRuleStatementListComponent.vue'),
	},
	{
		path: 'rule-condition-criteria',
		name: 'rule-condition-criteria',
		props: {
			entityType: 'BusinessPolicyConditionCriteria',
			disableRouterLink: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.CONDITION_CRITERIA',
			helpPage:
				'03__Business_Rules/6__Business_Policy_Condition_Criteria/business-rules-condition-criteria',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
];

export default [
	{
		path: '/rules',
		name: 'rules',
		redirect: function () {
			return childRedirectWithAccessContext('/rules', children, 'businessRulesDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.BUSINESS_RULES',
		},
		component: () => import('../../views/_dashboards/RulesDashboard.vue'),
		children: children,
	},
	{
		path: '/rules/business-rule/:id/:changeRequestId',
		name: 'business-rule',
		props: true,
		meta: {
			titleLocalizationKey: 'app.entity.BUSINESS_RULE',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BUSINESS_RULES',
					to: '/rules',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/rule/business-rule/BusinessRuleView.vue'),
	},
	{
		path: '/rules/rule-condition/:id/:changeRequestId',
		name: 'rule-condition',
		props: true,
		meta: {
			title: 'Business Policy Condition',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BUSINESS_RULES',
					to: '/rules',
				},
				{
					localizationKey: 'app.tab.CONDITIONS',
					to: '/rules/rule-conditions',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/rule/condition/BusinessRuleConditionView.vue'),
	},
	{
		path: '/rules/rule-action/:id/:changeRequestId',
		name: 'rule-action',
		props: true,
		meta: {
			title: 'Business Policy Action',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BUSINESS_RULES',
					to: '/rules',
				},
				{
					localizationKey: 'app.tab.ACTIONS',
					to: '/rules/rule-actions',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/rule/action/BusinessRuleActionView.vue'),
	},
	{
		path: '/rules/rule-statement/:id/:changeRequestId',
		name: 'rule-statement',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.BUSINESS_POLICY_STATEMENT',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BUSINESS_RULES',
					to: '/rules',
				},
				{
					localizationKey: 'app.tab.STATEMENTS',
					to: '/rules/rule-statements',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/rule/statement/BusinessRuleStatementView.vue'),
	},
	{
		path: '/rules/rule-action-message/:id/:changeRequestId',
		name: 'rule-action-message',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.BUSINESS_POLICY_STATEMENT',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BUSINESS_RULES',
					to: '/rules',
				},
				{
					localizationKey: 'app.tab.ACTION_MESSAGES',
					to: '/rules/rule-action-messages',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/rule/action-message/BusinessRuleActionMessageView'),
	},
];

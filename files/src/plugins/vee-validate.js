import * as rules from 'vee-validate/dist/rules';
import { extend } from 'vee-validate';
import Vue from 'vue';
import { i18n } from '@/plugins/vuetify';
import startCase from 'lodash-es/startCase';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import moment from 'moment-timezone';
import Formatters from '@/utils/Formatters';
import { SLO_OFFERING_STATUS } from '@/utils/mixins/enums/tmo/offering';

const localizeMessage = function (field, values) {
	values._field_ = i18n.t(`app.dynamic.fields.${field}`);
	return i18n.t(`validations.messages.${values._rule_}`, values);
};

for (const rule of Object.keys(rules)) {
	extend(rule, {
		...rules[rule], // copies rule configuration
		message: localizeMessage,
	});
}

extend('decimal', {
	params: ['decimals'],
	validate: (value, { decimals, separator }) => {
		if (value === null || value === undefined || value === '') {
			return {
				valid: false,
			};
		}
		if (Number(decimals) === 0) {
			return {
				valid: /^-?\d*$/.test(value),
			};
		}
		const decimalNumbers = decimals ? `{1,${decimals}}` : '+';
		const decimalSeparator = separator ? separator : '.';
		const regex = new RegExp(
			`^[-+]?\\d*(\\${decimalSeparator}\\d${decimalNumbers})?([eE]{1}[-]?\\d+)?$`
		);

		return {
			valid: regex.test(value),
		};
	},
	message: localizeMessage,
});

extend('integer', {
	validate: (value) => {
		if (Array.isArray(value)) {
			return value.every((el) => !/[.,]/.test(el));
		}
		if (isNaN(value)) return true;
		return !/[.,]/.test(value);
	},
	message: localizeMessage,
});

extend('maxIntegerDigits', {
	params: ['digits'],
	validate: (value, { digits }) => {
		if (isNaN(value)) return true;
		const intLength = value.toString().split('.');
		return parseFloat(value) < Math.pow(10, digits) && intLength[0].length <= digits;
	},
	message: localizeMessage,
});

extend('notEqualTo', {
	params: ['secondInput'],
	validate: (value, { secondInput }) => !(value === secondInput),
	message: localizeMessage,
	hasTarget: true,
});

extend('dateToValidation', {
	params: ['dateFrom', 'fromCurrent'],
	validate: (value, { dateFrom, fromCurrent }) => {
		if (dateFrom) {
			if (fromCurrent) {
				return Date.parse(value) >= Date.parse(dateFrom);
			}
			return Date.parse(value) > Date.parse(dateFrom);
		} else {
			return false;
		}
	},
	message: localizeMessage,
});

extend('timeToValidation', {
	params: ['timeFrom'],
	validate: (value, { timeFrom }) => {
		if (timeFrom) {
			return Vue.$moment.duration(value).asSeconds() > Vue.$moment.duration(timeFrom).asSeconds();
		} else {
			return false;
		}
	},
	message: localizeMessage,
});

extend('minMaxValidation', {
	params: ['min'],
	validate: (value, { min }) => {
		if (min) {
			return parseFloat(value) >= parseFloat(min);
		} else {
			return true; //validation doesn't see default values
		}
	},
	message: localizeMessage,
});

extend('greaterThanValidation', {
	params: ['min', 'target'],
	validate: (value, { min }) => {
		if (min) {
			return parseFloat(value) > parseFloat(min);
		} else {
			return true; //validation doesn't see default values
		}
	},
	message: localizeMessage,
});

extend('valueDefaultValidation', {
	params: ['min', 'max'],
	validate: (value, { min, max }) => {
		if (min && max) {
			let valueParsed = parseFloat(value);
			return parseFloat(min) <= valueParsed && valueParsed <= parseFloat(max);
		} else {
			return true; //validation doesn't see default values
		}
	},
	message: localizeMessage,
});

extend('min_or_null', {
	params: ['min'],
	validate: (value, { min }) => {
		if (min) {
			return value === null || value === undefined || parseFloat(value) >= parseFloat(min);
		} else {
			return true; //validation doesn't see default values
		}
	},
	message: localizeMessage,
});

extend('endDateEqualsOrBiggerValidation', {
	params: ['dateForm'],
	validate: (value, { dateForm }) => {
		if (dateForm) {
			return Date.parse(value) > Date.parse(dateForm);
		} else {
			return false;
		}
	},
	message: localizeMessage,
});

extend('checkAccountTypeWithPartnerCategory', {
	params: ['partner'],
	validate: (value, { partner }) => {
		if (value.id === partner) {
			return true;
		} else {
			return false; //validation doesn't see default values
		}
	},
	message: localizeMessage,
});

extend('max_or_null', {
	params: ['max'],
	validate: (value, { max }) => {
		if (max) {
			return value === null || value === undefined || parseFloat(value) <= parseFloat(max);
		} else {
			return true; //validation doesn't see default values
		}
	},
	message: localizeMessage,
});

extend('positive_or_null', {
	validate: (value) => {
		if (Array.isArray(value)) {
			return value.every((el) => el === null || el === undefined || el >= 0);
		}
		const currentValue = value && value.length ? Number(value[value.length - 1]) : value;
		return currentValue === null || currentValue === undefined || currentValue >= 0;
	},
	message: localizeMessage,
});

extend('negative_or_null', {
	validate: (value) => {
		return value === null || value === undefined || value < 0;
	},
	message: localizeMessage,
});

extend('dateTimeNotInPastValidation', {
	validate: (value) => {
		return Date.parse(value) >= Date.now();
	},
	message: localizeMessage,
});

extend('dateTimeInNumOfDaysPastValidation', {
	params: ['previousDate', 'Days'],
	validate: (value, { previousDate, Days }) => {
		if (previousDate) {
			return (
				moment(value).format(Formatters.DATE_FORMAT) >=
				moment(previousDate).add(Days, 'days').format(Formatters.DATE_FORMAT)
			);
		}
		return Date.parse(value) >= Date.now();
	},
	message: localizeMessage,
});

extend('dateNotInPastValidation', {
	params: ['notAllowToday'],
	validate: (value, { notAllowToday }) => {
		const defaultTimeZone = window.$app?.$moment?.defaultZone?.name;

		if (defaultTimeZone?.length) {
			const today = moment().tz(defaultTimeZone).format(Formatters.DATE_FORMAT);
			const targetDay = moment(value).tz(defaultTimeZone).format(Formatters.DATE_FORMAT);
			if (notAllowToday) {
				return targetDay > today;
			} else {
				return targetDay >= today;
			}
		} else {
			let now = new Date();
			let today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
			if (notAllowToday) {
				return Date.parse(value) > today;
			} else {
				return Date.parse(value) >= today;
			}
		}
	},
	message: localizeMessage,
});

extend('textIsStartCase', {
	validate: (value) => {
		let startCaseText = startCase(value).replaceAll(' ', '');
		return value === startCaseText;
	},
	message: localizeMessage,
});

extend('oneOfValidation', {
	params: ['value2', 'value3', 'value4'],
	validate: (value, { value2, value3, value4 }) => {
		return !!oneOf([value, value2, value3, value4]);
	},
	message: localizeMessage,
});

extend('oneOfValidationNullable', {
	params: ['value2', 'value3', 'value4'],
	validate: (value, { value2, value3, value4 }) => {
		return !!oneOf([value, value2, value3, value4], true);
	},
	message: localizeMessage,
});

extend('atLeastOneValidation', {
	params: ['value2', 'value3', 'value4', 'value5'],
	validate: (value, { value2, value3, value4, value5 }) => {
		return !![value, value2, value3, value4, value5].filter(
			(v) => v !== null && v !== undefined && v !== false && v.length !== 0
		).length;
	},
	message: localizeMessage,
});

extend('mandatoryIfTrue', {
	params: ['valueToBeTrue'],
	validate: (value, { valueToBeTrue }) => {
		if (valueToBeTrue === true) {
			if (Array.isArray(value)) {
				return {
					required: true,
					valid: !!value.length,
				};
			}
			return {
				required: true,
				valid: value !== undefined && value !== null,
			};
		} else {
			return {
				required: false,
				valid: true,
			};
		}
	},
	message: localizeMessage,
	computesRequired: true,
});

extend('mandatoryIfFalse', {
	params: ['valueToBeFalse'],
	validate: (value, { valueToBeFalse }) => {
		if (valueToBeFalse === false) {
			return {
				required: true,
				valid: value !== undefined && value !== null,
			};
		} else {
			return {
				required: false,
				valid: true,
			};
		}
	},
	message: localizeMessage,
	computesRequired: true,
});

extend('mandatoryIfValueIs', {
	params: ['target', 'targetValue'],
	validate: (value, { target, targetValue }) => {
		if (target !== null && target !== undefined && target === targetValue) {
			return {
				required: true,
				valid: value !== undefined && value !== null,
			};
		} else {
			return {
				required: false,
				valid: true,
			};
		}
	},
	message: localizeMessage,
	computesRequired: true,
});

extend('mandatoryIfValueIsNot', {
	params: ['target', 'targetValue'],
	validate: (value, { target, targetValue }) => {
		if (target !== null && target !== undefined && target !== targetValue) {
			return {
				required: true,
				valid: value !== undefined && value !== null,
			};
		} else {
			return {
				required: false,
				valid: true,
			};
		}
	},
	message: localizeMessage,
	computesRequired: true,
});

extend('mandatoryIfValueIsNotIn', {
	params: ['target', 'targetValue1', 'targetValue2', 'targetValue3'],
	validate: (value, { target, targetValue1, targetValue2, targetValue3 }) => {
		if (
			target !== null &&
			target !== undefined &&
			target !== targetValue1 &&
			target !== targetValue2 &&
			target !== targetValue3
		) {
			return {
				required: true,
				valid: value !== undefined && value !== null,
			};
		} else {
			return {
				required: false,
				valid: true,
			};
		}
	},
	message: localizeMessage,
	computesRequired: true,
});

extend('url', {
	validate: (value) => {
		const regEx =
			/^(https?|ftp|file):\/\/((?!(https?|ftp|file):\/\/)[-a-zA-Z\d+&@#/%?=~_|!:,.;])*[-a-zA-Z\d+&@#/%=~_|]$/;

		if (Array.isArray(value)) {
			return value.every((x) => regEx.test(x));
		}
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('alphaNumeric', {
	validate: (value) => {
		const regEx = /^[a-zA-Z0-9]*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('alphaNumDashFormat', {
	validate: (value) => {
		const regEx = /^[\da-z]{2}-[\da-z]{3}-[\da-z]{4}$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('zipFormat', {
	validate: (value) => {
		const regExZipFormatPlus = /^[\d]{5}-[\d]{4}$/;
		const regExZipFormat = /^[\d]{5}$/;
		return value.match(regExZipFormat) || value.match(regExZipFormatPlus);
	},
	message: localizeMessage,
});

extend('numDashFormat', {
	validate: (value) => {
		const regEx = /^\d{3}-\d{3}-\d{4}$/;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('alphaNumSpec', {
	validate: (value) => {
		const regEx = /^[\da-z.\-()$\s]*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('alphaNumUnderScoreDotDollarSpec', {
	validate: (value) => {
		const regEx = /^[\da-z.\-()$_\s]*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('alphaNumUnderScoreDotSpec', {
	validate: (value) => {
		const regEx = /^[\da-z._]*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('alphaNumUnderScoreSpec', {
	validate: (value) => {
		const regEx = /^[a-zA-Z0-9_]*$/;
		let isValid = true;
		if (Array.isArray(value)) {
			value.forEach((x) => {
				if (!regEx.test(x)) {
					isValid = false;
				}
			});

			return isValid;
		}
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('alphaNumUnderScoreSpaceSpec', {
	validate: (value) => {
		const regEx = /^[a-zA-Z0-9_ ]*$/;
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('alphaNumDollarUnderScoreSpec', {
	validate: (value) => {
		const regEx = /^[a-zA-Z0-9-$% ]*$/;
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('alphaNumDollarUnderScoreDotSpec', {
	validate: (value) => {
		const regEx = /^[a-zA-Z0-9-$%.)( ]*$/;
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('alphaSpaceHyphenSpec', {
	validate: (value) => {
		const regEx = /^[a-zA-Z-]+( [a-zA-Z-]+)*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('brandCrossValidation', {
	params: ['newBrands', 'existingBrands'],
	validate(value, { newBrands, existingBrands }) {
		let target = newBrands;
		if (typeof existingBrands === 'string') {
			existingBrands = existingBrands.split(',');
		}
		if (existingBrands && existingBrands.length) {
			target = [...(target ?? []), ...existingBrands];
		}
		target = target.map((val) => val.toUpperCase());
		return value?.every((el) => {
			const splitVal = el.toUpperCase().split('=');
			const regEx = /^[a-zA-Z]{1,20}$/i;
			if (splitVal && splitVal.length === 2) {
				if (splitVal[0].match(regEx)) {
					const val = splitVal[1]?.split(',');
					if (val && val.length > 1) {
						return val?.every((e) => target.includes(e));
					}
					return target.includes(splitVal[1]);
				}
			}
			return false;
		});
	},
	message: localizeMessage,
});

extend('suppressBrandProvisioningBySystemValidation', {
	params: ['newBrands', 'existingBrands'],
	validate(value, { newBrands, existingBrands }) {
		let target = newBrands;
		let systems = ['IN', 'SC'];
		let systemsAll = ['IN', 'SC', 'ALL'];
		if (typeof existingBrands === 'string') {
			existingBrands = existingBrands.split(',');
		}
		if (existingBrands && existingBrands.length) {
			target = [...(target ?? []), ...existingBrands];
		}
		target = target.map((val) => val.toUpperCase());
		return value?.every((el) => {
			const splitVal = el.toUpperCase().split('=');
			const regEx = /^[a-zA-Z]{1,20}$/i;
			if (splitVal && splitVal.length === 2) {
				if (splitVal[0].match(regEx) && target.includes(splitVal[0])) {
					const val = splitVal[1]?.split(',');
					if (val && val.length > 1) {
						return val?.every((e) => systems.includes(e));
					}
					return systemsAll.includes(splitVal[1]);
				}
			}
			return false;
		});
	},
	message: localizeMessage,
});

extend('alphaNumericDashSpace', {
	validate: (value) => {
		const regEx = /^[a-z0-9\-\s]*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('alphaNumericSpace', {
	validate: (value) => {
		const regEx = /^[a-z0-9\s]*$/i;
		return !!value.match(regEx);
	},
	message: localizeMessage,
});

extend('serverValidation', (params) => {
	if (!params.value) {
		return false;
	}
	const fieldName = params.formField.customNameValidation ?? params.formField.value;
	const fieldValue = params.value;
	const validationUrl = params.formField.serverValidationAction;

	return RepositoryFactory.get('repoChangeRequestValidate')
		.validate(
			[
				{
					action: validationUrl,
					payload: { [fieldName]: fieldValue },
				},
			],
			`propertyPath=${
				params.formField?.isServerValidationByName ? params.formField.name : fieldName
			}`
		)
		.then(({ data }) => {
			const error = data.length > 0 ? data.find((error) => error.propertyPath === fieldName) : null;
			return error ? `{_field_}: ${error.message}` : true;
		})
		.catch((error) => {
			EventBus.$emit('global-error', error);
			return { valid: true };
		});
});

extend('keyValueUrl', {
	validate: (value) => {
		const regEx =
			/^\w+=(https?|ftp|file):\/\/((?!(https?|ftp|file):\/\/)[-a-zA-Z\d+&@#/%?=~_|!:,.;])*[-a-zA-Z\d+&@#/%=~_|]$/;

		let isValid = true;
		if (typeof value === 'object') {
			value.forEach((x) => {
				if (!regEx.test(x)) {
					isValid = false;
				}
			});
			return isValid;
		}
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('mrcGlSum', {
	params: ['target1', 'target2'],
	validate: (value, { target1, target2 }) => {
		let sum = parseFloat(value) + parseFloat(target1) + parseFloat(target2);
		return sum.toFixed(1) === '100.0';
	},
	message: localizeMessage,
});

extend('oneDecimalPosition', {
	validate: (value) => {
		const regEx = /^([0-9]{1,3})\.[\d]{1}$/;
		return regEx.test(value);
	},
	message: localizeMessage,
});

extend('apnFormatValidator', {
	validate: (value) => {
		if (value && value.length) {
			const currentApnValue = value[value.length - 1];
			const regEx = /^([a-zA-Z0-9\.-])+([=]){1}([a-zA-Z0-9\.-])+?$/;
			return regEx.test(currentApnValue);
		} else {
			return {
				valid: false,
			};
		}
	},
	message: localizeMessage,
});

extend('notAllSpaces', {
	validate: (value) => {
		return value.trim().length;
	},
	message: localizeMessage,
});

extend('customMaxValidator', {
	params: ['digits'],
	validate: (value, { digits }) => {
		if (value) {
			if (Array.isArray(value)) {
				return value.every((el) => parseFloat(el) < Math.pow(10, digits));
			}
			return value && parseFloat(value) < Math.pow(10, digits);
		}
	},
	message: localizeMessage,
});

extend('customMinValidator', {
	params: ['digits'],
	validate: (value, { digits }) => {
		if (value) {
			if (Array.isArray(value)) {
				return value.every((el) => parseFloat(el) > Math.pow(10, digits - 1));
			}
			return value && parseFloat(value) > Math.pow(10, digits - 1);
		}
	},
	message: localizeMessage,
});

extend('dateNotInFutureValidation', {
	params: ['fieldName', 'status'],
	validate: (value, { fieldName, status }) => {
		const defaultTimeZone = window.$app?.$moment?.defaultZone?.name;
		const now = new Date();

		const targetDay = defaultTimeZone.length
			? moment(value).tz(defaultTimeZone).format(Formatters.DATE_FORMAT)
			: Date.parse(value);

		const today = defaultTimeZone.length
			? moment().tz(defaultTimeZone).format(Formatters.DATE_FORMAT)
			: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

		switch (fieldName) {
			case 'availableFrom':
				if (
					(status === SLO_OFFERING_STATUS.ACTIVE.id && targetDay > today) ||
					(status === SLO_OFFERING_STATUS.DISCONTINUED.id && targetDay >= today)
				) {
					return false;
				}
				break;
			case 'availableTo':
				if (status === SLO_OFFERING_STATUS.DISCONTINUED.id && targetDay >= today) {
					return false;
				}
				break;
		}

		return true;
	},
	message: localizeMessage,
});

extend('dateNotInPastByStatus', {
	params: ['fieldName', 'status'],
	validate: (value, { fieldName, status }) => {
		const defaultTimeZone = window.$app?.$moment?.defaultZone?.name;
		const now = new Date();

		const targetDay = defaultTimeZone.length
			? moment(value).tz(defaultTimeZone).format(Formatters.DATE_FORMAT)
			: Date.parse(value);

		const today = defaultTimeZone.length
			? moment().tz(defaultTimeZone).format(Formatters.DATE_FORMAT)
			: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

		switch (fieldName) {
			case 'availableFrom':
				if (
					(status === SLO_OFFERING_STATUS.DISCONTINUED.id && targetDay >= today) ||
					(status === SLO_OFFERING_STATUS.RELEASED.id && targetDay <= today)
				) {
					return false;
				}
				break;
			case 'availableTo':
				if (
					(status === SLO_OFFERING_STATUS.ACTIVE.id ||
						status === SLO_OFFERING_STATUS.RELEASED.id) &&
					targetDay <= today
				) {
					return false;
				}
				break;
		}
		return true;
	},
	message: localizeMessage,
});

function oneOf(args, nullable = false) {
	if (nullable) {
		return args && args.filter((v) => v !== null && v !== undefined && v !== false).length <= 1;
	}
	return args && args.filter((v) => v !== null && v !== undefined && v !== false).length === 1;
}

extend('mrcIncdOverageValidation', {
	params: ['overageUnit', 'maxGB', 'maxMB', 'maxKB'],
	validate: (value, { overageUnit, maxGB, maxMB, maxKB }) => {
		if (overageUnit === 'MB') {
			return parseFloat(value) <= parseFloat(maxMB);
		} else if (overageUnit === 'GB') {
			return parseFloat(value) <= parseFloat(maxGB);
		} else if (overageUnit === 'KB') {
			return parseFloat(value) <= parseFloat(maxKB);
		}
		return true;
	},
	message: localizeMessage,
});

extend('mrcIncdOverageDecimalValidation', {
	validate: (value) => {
		const decValue = value.toString().split('.')[1];
		if (decValue) {
			return ['5', '25', '50', '75'].includes(decValue);
		}
		return true;
	},
	message: localizeMessage,
});

extend('mpgValueValidation', {
	validate: (value) => {
		const isNum = !isNaN(value);
		if (isNum && value > 0) {
			const regexp = /^(?:\d{1,13}(?:\.\d{0,2})?)?$/;
			const inputValue = parseFloat(value);
			return regexp.test(inputValue);
		} else return false;
	},
	message: localizeMessage,
});

extend('brandValidation', {
	params: ['val'],
	validate: (value, { val }) => {
		return val === 'true';
	},
	message: localizeMessage,
});

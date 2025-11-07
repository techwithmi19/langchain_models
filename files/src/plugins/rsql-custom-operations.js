import { Operation } from 'rsql-builder';

var __createBinding =
	(this && this.__createBinding) ||
	(Object.create
		? function (o, m, k, k2) {
				if (k2 === undefined) k2 = k;
				Object.defineProperty(o, k2, {
					enumerable: true,
					get: function () {
						return m[k];
					},
				});
		  }
		: function (o, m, k, k2) {
				if (k2 === undefined) k2 = k;
				o[k2] = m[k];
		  });
var __setModuleDefault =
	(this && this.__setModuleDefault) ||
	(Object.create
		? function (o, v) {
				Object.defineProperty(o, 'default', { enumerable: true, value: v });
		  }
		: function (o, v) {
				o['default'] = v;
		  });
var __importStar =
	(this && this.__importStar) ||
	function (mod) {
		if (mod && mod.__esModule) return mod;
		var result = {};
		if (mod != null)
			for (var k in mod)
				if (k !== 'default' && Object.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
		__setModuleDefault(result, mod);
		return result;
	};
Object.defineProperty(exports, '__esModule', { value: true });
const escape_value_1 = __importStar(require('/node_modules/rsql-builder/dist/escape-value'));

export function includesAll(...args) {
	return new Operation(
		new escape_value_1.EscapedValue(`(${args.map(escape_value_1.default)})`),
		'=includesAll='
	);
}

export function includesOnly(...args) {
	return new Operation(
		new escape_value_1.EscapedValue(`(${args.map(escape_value_1.default)})`),
		'=includesOnly='
	);
}

export function includesOne(...args) {
	return new Operation(
		new escape_value_1.EscapedValue(`(${args.map(escape_value_1.default)})`),
		'=includesOne='
	);
}

export function notIncludes(...args) {
	return new Operation(
		new escape_value_1.EscapedValue(`(${args.map(escape_value_1.default)})`),
		'=notIncludes='
	);
}

export function like(value) {
	return new Operation(`*${value}*`, '==');
}

import last from 'lodash-es/last';

export default {
	debug(...messages) {
		this._logMessage('debug', messages);
	},
	info(...messages) {
		this._logMessage('info', messages);
	},
	warning(...messages) {
		this._logMessage('warning', messages);
	},
	error(...messages) {
		this._logMessage('error', messages);
	},
	fatal(...messages) {
		this._logMessage('fatal', messages);
	},
	debugTable(message) {
		if (process.env.NODE_ENV !== 'production') {
			const meta = this._getVueData();
			console.log(`debug | ${meta} | TABLE:`);
			console.table(message);
		}
	},
	infoTable(message) {
		if (process.env.NODE_ENV !== 'production') {
			const meta = this._getVueData();
			console.log(`debug | ${meta} | TABLE:`);
			console.table(message);
		}
	},
	_getVueData() {
		let error = {};
		try {
			throw new Error('');
		} catch (e) {
			error = e;
		}

		if (error.stack !== null && error.stack !== undefined) {
			const stackTrace = error.stack.split('\n')[4];

			let component;
			let method;

			if (stackTrace.includes('.vue') && stackTrace.indexOf('/') > -1) {
				component = last(stackTrace.split('/'));
				if (component.indexOf('.') > -1) {
					component = component.split('.')[0];
				}
			}

			if (stackTrace && stackTrace.indexOf(' ') > -1) {
				method = stackTrace.trim().split(' ')[1];
				if (method.indexOf('.') > -1) {
					method = method.split('.')[1];
				}
			}

			return `${component ? component : 'unknown component'} | ${
				method ? method : 'unknown method'
			}`;
		} else {
			return '';
		}
	},
	_logMessage(level, messages) {
		if (process.env.NODE_ENV !== 'production') {
			const meta = this._getVueData();
			if (level === 'warning') {
				console.warn(`${level} | ${meta} |`, ...messages);
			} else if (level === 'error' || level === 'fatal') {
				console.error(`${level} | ${meta} |`, ...messages);
			} else {
				console.log(`${level} | ${meta} |`, ...messages);
			}
		} else {
			const uiDebugMode = !!window?.['__uiDebugMode'];
			if (level === 'warning') {
				const meta = this._getVueData();
				console.warn(`prod ${level} | ${meta} |`, ...messages);
			} else if (level === 'error' || level === 'fatal') {
				const meta = this._getVueData();
				console.error(`prod ${level} | ${meta} |`, ...messages);
			} else if (uiDebugMode) {
				const meta = this._getVueData();
				console.log(`prod ${level} | ${meta} |`, ...messages);
			}
		}
	},
};

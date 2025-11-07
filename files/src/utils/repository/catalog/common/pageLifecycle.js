export class PageLifecycle extends EventTarget {
	constructor() {
		super();
		this.state = this.getState();
		const fn = () => this.stateChange(this.getState()),
			opt = { capture: true },
			events = {
				pageshow: fn,
				focus: fn,
				blur: fn,
				visibilitychange: fn,
				resume: fn,
				freeze: () => this.stateChange('frozen'),
				pagehide: (event) => this.stateChange(event.persisted ? 'frozen' : 'terminated'),
			};
		for (const [event, fn] of Object.entries(events)) window.addEventListener(event, fn, opt);
	}

	getState() {
		return document.visibilityState === 'hidden'
			? 'hidden'
			: document.hasFocus()
			? 'active'
			: 'passive';
	}

	stateChange(nextState) {
		if (nextState === this.state) return;
		const prevState = this.state;
		this.state = nextState;
		this.dispatchEvent(Object.assign(new Event('stateChange'), { prevState, state: this.state }));
	}
}

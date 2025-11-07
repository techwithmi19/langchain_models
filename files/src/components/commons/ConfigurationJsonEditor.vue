<template>
	<div>
		<div v-if="showControls" class="pb-2 d-flex flex-row align-center">
			<slot name="prepend"></slot>
			<v-spacer />
			<slot name="additionalActionsPrepend"></slot>
			<v-btn
				color="primary"
				:disabled="error"
				:name="saveButtonName"
				:aria-label="saveButtonName"
				:loading="loading"
				@click="onSave()"
			>
				{{ saveButtonName ? saveButtonName : $t('app.label.SAVE_ACTION') }}
			</v-btn>
			<slot name="additionalActionsAppend"></slot>
		</div>
		<div class="jsoneditor-vue"></div>
	</div>
</template>

<script>
import 'vue-json-editor/assets/jsoneditor.css';
import JsonEditor from 'vue-json-editor/assets/jsoneditor';

export default {
	name: 'ConfigurationJsonEditor',
	props: {
		value: [String, Number, Object, Array],
		showControls: [Boolean],
		saveButtonName: {
			type: String,
		},
		expandedOnStart: {
			type: Boolean,
			default: false,
		},
		mode: {
			type: String,
			default: 'tree',
		},
		modes: {
			type: Array,
			default: function () {
				return ['tree', 'code', 'form', 'text', 'view'];
			},
		},
		lang: {
			type: String,
			default: 'en',
		},
		loading: {
			type: Boolean,
		},
	},
	data() {
		return {
			editor: null,
			error: false,
			json: this.value,
			internalChange: false,
			expandedModes: ['tree', 'view', 'form'],
		};
	},
	watch: {
		value: {
			async handler(val) {
				if (!this.internalChange) {
					await this.setEditor(val);
					this.expandAll();
				}
			},
			deep: true,
		},
	},
	mounted() {
		let self = this;
		let options = {
			mode: this.mode,
			modes: this.modes, // allowed modes
			onChange() {
				try {
					let json = self.editor.get();
					self.json = json;
					self.$emit('json-change', json);
					self.error = false;
					self.internalChange = true;
					self.$emit('input', json);
					self.$nextTick(function () {
						self.internalChange = false;
					});
				} catch (e) {
					self.$emit('has-error', e);
					self.error = true;
				}
			},
			onModeChange() {
				self.expandAll();
			},
		};
		this.editor = new JsonEditor(this.$el.querySelector('.jsoneditor-vue'), options, this.json);
	},
	methods: {
		expandAll() {
			if (this.expandedOnStart && this.expandedModes.includes(this.editor.getMode())) {
				this.editor.expandAll();
			}
		},
		onSave() {
			this.$emit('json-save', this.json);
		},
		async setEditor(value) {
			if (this.editor) this.editor.set(value);
		},
	},
};
</script>

<style scoped>
.ace_line_group {
	text-align: left;
}

>>> .json-editor-container {
	display: flex;
	width: 100%;
}

>>> .json-editor-container .tree-mode {
	width: 50%;
}

>>> .json-editor-container .code-mode {
	flex-grow: 1;
}

>>> .jsoneditor-btns {
	text-align: center;
	margin-top: 10px;
}

>>> .jsoneditor-vue .jsoneditor-outer {
	min-height: 250px;
}

>>> div.jsoneditor-tree {
	min-height: 250px;
}

>>> div.jsoneditor-mode-text .jsoneditor-text {
	min-height: 250px;
}

>>> div.ace-jsoneditor {
	min-height: 250px;
}

>>> .json-save-btn {
	background-color: #20a0ff;
	border: none;
	color: #fff;
	padding: 5px 10px;
	border-radius: 5px;
}

>>> .json-save-btn:focus {
	outline: none;
}

>>> .json-save-btn[disabled] {
	background-color: #1d8ce0;
}

>>> code {
	background-color: #f5f5f5;
}
</style>

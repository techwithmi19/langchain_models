<template>
	<div v-if="loading" class="d-flex flex-row align-center">
		<div>{{ placeholder }}</div>
		<v-progress-circular indeterminate color="primary" size="25" class="mx-2" />
	</div>
	<div v-else>
		<template v-if="!isError">
			<template v-if="value">
				<slot name="result" :value="value"></slot>
			</template>
		</template>
		<template v-else>
			<slot name="error" :error="error"> </slot>
		</template>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'PromiseRendererWithCache',
	props: {
		repositoryName: {
			type: String,
		},
		entityId: {
			type: String,
		},
		entityChangeRequestId: {
			type: String,
		},
		entityParentId: {
			type: String,
		},
		entityType: {
			type: String,
		},
		placeholder: {
			type: String,
			default: 'Wait loading...',
		},
	},
	data() {
		return {
			value: null,
			error: null,
			isError: false,
			loading: false,
		};
	},
	computed: {
		...mapGetters('cache', {
			getPromiseCacheItem: 'getPromiseCacheItem',
			getPromiseCacheKeyPresence: 'getPromiseCacheKeyPresence',
			getPromiseCache: 'getPromiseCache',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValuesById: 'getStoreReferenceValuesById',
		}),
		cacheKey() {
			return `${this.repositoryName}_${this.entityId}_${this.entityChangeRequestId}`;
		},
	},
	watch: {
		entityId(newValue, oldValue) {
			if (newValue !== oldValue) {
				this.resolvePromise();
			}
		},
	},
	mounted() {
		this.resolvePromise();
	},
	methods: {
		resolvePromise() {
			this.value = null;
			this.error = null;
			this.loading = false;
			this.isError = false;

			if (this.entityType) {
				let metaType = TypeMetaFactory.getMetaType(this.entityType);
				if (metaType === 'immutable') {
					let storeName = TypeMetaFactory.getStoreName(this.entityType);
					if (storeName) {
						let storedValues = this.getStoreReferenceValuesById(storeName, this.entityId);
						if (storedValues && storedValues.length > 0) {
							this.value = storedValues[0];
							return;
						}
					}
				}
			}

			let cachedItemKey = this.cacheKey;
			let cacheKeyPresence = this.getPromiseCacheKeyPresence(cachedItemKey);

			if (cacheKeyPresence) {
				this.getCachedItem(cachedItemKey)
					.then((value) => {
						this.value = value;
					})
					.catch((error) => {
						this.error = error;
						this.isError = true;
					});
			} else {
				this.cachePromiseResolutionResult(null);

				if (this.repositoryName) {
					try {
						//Todo: support old repo
						let repo = RepositoryFactory.get(this.repositoryName);

						let isDynamic =
							DynamicRootEntityRepository.prototype.isPrototypeOf(repo) ||
							DynamicNestedEntityRepository.prototype.isPrototypeOf(repo);

						let promise;

						if (isDynamic) {
							promise = repo.getWithOpts({
								id: this.entityId,
								fetchMode: 'mergedChangeRequest',
								changeRequestId: this.entityChangeRequestId,
								parentId: this.entityParentId,
							});
						} else {
							promise = repo.get(this.entityId, this.entityChangeRequestId, this.entityParentId);
						}
						this.loading = true;
						promise
							.then((result) => {
								this.value = result.data[0] ? result.data[0] : result.data;
								this.cachePromiseResolutionResult(this.value);
							})
							.catch((error) => {
								this.$store.dispatch('cache/purgeItemFromPromiseCache', cachedItemKey);
								this.error = error;
								this.isError = true;
							})
							.finally(() => {
								this.loading = false;
							});
					} catch (e) {
						this.$store.dispatch('cache/purgeItemFromPromiseCache', cachedItemKey);
						this.error = e;
						this.isError = true;
					}
				}
			}
		},
		cachePromiseResolutionResult(event) {
			this.$store.dispatch('cache/putToPromiseCache', {
				key: this.cacheKey,
				value: event,
			});
		},
		getCachedItem(cachedItemKey) {
			return new Promise((resolve, reject) => {
				let timeouts = [];
				for (let i = 0; i < 20; i++) {
					timeouts[i] = setTimeout(() => {
						let cachedItem = this.getPromiseCacheItem(cachedItemKey);
						if (cachedItem) {
							timeouts.forEach((el) => clearTimeout(el));
							resolve(cachedItem);
						} else {
							if (i === 19) {
								console.error(`Cannot find item in the cache ${cachedItemKey}`);
								reject(`Cannot find item in the cache ${cachedItemKey}`);
							}
						}
					}, i * 500);
				}
			});
		},
	},
};
</script>

<style scoped></style>

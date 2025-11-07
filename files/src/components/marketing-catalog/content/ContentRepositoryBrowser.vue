<template>
	<div v-frag>
		<v-row class="mb-2 header-content-hub">
			<v-col class="d-flex flex-row align-center">
				<dashboard-view-header
					:guide-page="'05__Marketing_Catalog__marketing/7__Content_Hub__marketing/content_hub'"
				/>
			</v-col>
		</v-row>

		<div v-if="!token">
			<v-card class="elevation-1 pa-4">
				<v-row>
					<v-col>
						<span class="text-h5">{{ $t('app.marketing.LOG_IN_TO_CONTENT_REPOSITORY') }}</span>
					</v-col>
				</v-row>
				<v-row>
					<v-col xs="12" sm="6" md="6" lg="6" xl="6">
						<v-form>
							<v-text-field v-model="login" :label="$t('app.label.LOGIN')" />
							<v-text-field v-model="password" :label="$t('app.label.PASSWORD')" type="password" />
							<v-btn color="primary" @click="authorize">
								{{ $t('app.label.LOGIN') }}
							</v-btn>
						</v-form>
					</v-col>
				</v-row>
			</v-card>
		</div>

		<div v-else>
			<entity-view-loader v-if="loadingTree" ignore-global-config />
			<v-card v-else :class="cardClass" class="elevation-1">
				<div v-if="!readOnlyMode" class="d-flex flex-column pa-4">
					<div class="d-flex flex-row justify-space-between align-center pl-1">
						<div class="d-flex flex-grow-1 flex-row align-center justify-start">
							<v-btn color="primary" class="mr-2" @click="fileUploadMode = true">
								{{ $t('app.marketing.UPLOAD_FILES') }}
							</v-btn>
							<v-btn color="primary" class="mr-2" @click="initCreateFolder">
								{{ $t('app.marketing.CREATE_FOLDER') }}
							</v-btn>
						</div>
						<div class="d-flex flex-grow-1 flex-row align-center justify-end">
							<v-text-field
								v-model="search"
								:prepend-inner-icon="globalIcons.actions.magnify"
								:label="$t('app.label.SEARCH')"
								dense
								single-line
								hide-details
								clearable
								filled
								rounded
								class="d-inline-flex mr-2"
								@input="clickSearchInTree"
								@click:clear="clickClearSearchInTree"
							/>

							<v-btn icon class="blue-grey lighten-5 mr-2" @click="openSorting">
								<v-icon>{{ globalIcons.actions.filter }}</v-icon>
							</v-btn>
							<div v-if="isSorting" class="d-inline-flex align-center">
								<span
									class="grey--text text--darken-2 mr-2"
									style="white-space: nowrap; margin-top: 1px"
								>
									Sort By
								</span>
								<v-select
									v-model="sortBy"
									:items="sortByItems"
									class="mr-2"
									dense
									hide-details
									clearable
									filled
									rounded
								/>
								<toggle v-model="sortDirection" :items="sortDirectionItems" small class="mr-2" />
								<v-btn v-if="isSorting" icon class="blue-grey lighten-5" @click="clickSorting">
									<v-icon>{{ globalIcons.actions.confirm }}</v-icon>
								</v-btn>
							</div>
						</div>
					</div>
					<div v-if="fileUploadMode">
						<file-drag-and-drop @updateUploadFiles="updateUploadFiles">
							<template v-slot:actions>
								<v-btn color="primary" class="mr-2" :loading="uploading" @click="uploadFiles">
									{{ $t('app.label.UPLOAD') }}
								</v-btn>
								<cancel-action-button @cancelAction="cancelUpload" />
							</template>
						</file-drag-and-drop>
					</div>
				</div>
				<v-divider v-if="!readOnlyMode" />
				<entity-view-loader v-if="loadingContentTree" ignore-global-config />
				<v-container v-if="!loadingContentTree" fluid>
					<v-row>
						<v-col cols="3" style="border-right: 1px solid lightgrey">
							<v-treeview
								:items="folders"
								activatable
								hoverable
								:on-icon="globalIcons.label.folderClosed"
								:open.sync="openNodes"
								:active="selectedFolders"
								@update:active="clickSelectFolderInTree"
							>
								<template v-slot:prepend="{ open }">
									<v-icon>
										{{ open ? globalIcons.label.folderOpen : globalIcons.label.folderClosed }}
									</v-icon>
								</template>
							</v-treeview>
						</v-col>

						<v-col v-if="!viewDetails" cols="9" class="bg lighten-5">
							<v-row v-if="selectedFolders[0]" class="pa-3">
								<v-col
									v-if="selectedFolder && selectedFolder.id !== '0'"
									xl="4"
									lg="4"
									md="6"
									sm="6"
									class="pa-3 ma-0"
								>
									<v-card
										class="asset-card d-flex flex-column flex-grow-1 justify-space-between"
										elevation="1"
										@click="clickSelectParentFolder()"
									>
										<div style="height: 150px" class="d-flex flex-row justify-center">
											<v-icon size="100">{{ globalIcons.label.folder }}</v-icon>
										</div>
										<v-card-title class="body-2 d-flex flex-column align-start">
											{{ $t('app.label.ELLIPSIS') }}
											<span class="grey--text">
												{{ $t('app.files.FOLDER') }}
											</span>
										</v-card-title>
									</v-card>
								</v-col>

								<v-col
									v-for="item of folderItems"
									:key="item.id"
									xl="4"
									lg="4"
									md="6"
									sm="6"
									class="pa-3 ma-0"
								>
									<template v-if="item.type === 'FOLDER'">
										<v-card
											class="asset-card d-flex flex-column flex-grow-1 justify-space-between"
											elevation="1"
											@click="clickSelectFolder(item)"
										>
											<div style="height: 150px" class="d-flex flex-row justify-center">
												<v-icon size="100">{{ globalIcons.label.folder }}</v-icon>
											</div>

											<v-card-title class="d-flex flex-row justify-space-between">
												<div class="body-2 d-flex flex-column align-start">
													<entity-truncated-field
														:field-text="item.name"
														:max-length-override="25"
													/>
													<span class="grey--text">
														{{ $t('app.files.FOLDER') }}
													</span>
												</div>
												<div class="d-flex flex-column justify-center align-end">
													<v-btn icon @click.stop="deleteFolder(item)">
														<v-icon>{{ globalIcons.actions.delete }}</v-icon>
													</v-btn>
												</div>
											</v-card-title>
										</v-card>
									</template>
									<template
										v-else-if="item.type === 'ASSET' && item['systemContentType'] === 'Image'"
									>
										<v-card
											class="asset-card d-flex flex-column flex-grow-1 justify-space-between"
											:href="selectorMode ? '' : ''"
											elevation="1"
										>
											<v-img
												:src="getImageStaticAssetPreviewUrl(item)"
												max-height="150"
												contain
												@click="clickSelectImage(item, getImageStaticAssetPreviewUrl(item))"
											/>
											<v-card-title
												class="d-flex flex-row flex-nowrap align-center justify-space-between"
											>
												<div class="body-2 d-flex flex-column align-start">
													<entity-truncated-field
														:field-text="item.filename"
														:max-length-override="25"
													/>
													<span class="grey--text">{{ item['systemContentType'] }}</span>
												</div>
												<div class="d-flex">
													<v-btn icon @click.stop="viewAssetDetails(item)">
														<v-icon>{{ globalIcons.label.info }}</v-icon>
													</v-btn>
													<v-btn icon @click.stop="clickDeleteAsset(item)">
														<v-icon>{{ globalIcons.actions.delete }}</v-icon>
													</v-btn>
												</div>
											</v-card-title>
										</v-card>
									</template>
									<template v-else>
										<v-card
											class="asset-card d-flex flex-column flex-grow-1 justify-space-between"
											:href="getStaticAssetUrl(item)"
											elevation="1"
										>
											<div></div>
											<v-card-title class="body-2 d-flex flex-column align-start">
												<entity-truncated-field
													:field-text="item.filename"
													:max-length-override="25"
												/>
												<span class="grey--text">{{ item['systemContentType'] }}</span>
											</v-card-title>
										</v-card>
									</template>
								</v-col>
							</v-row>
						</v-col>
						<v-col v-else cols="9">
							<v-row>
								<v-col>
									<v-btn icon @click="viewDetailsBackToBrowsing">
										<v-icon>{{ globalIcons.actions.goBack }}</v-icon>
									</v-btn>
								</v-col>
							</v-row>
							<v-row class="px-2 py-3">
								<v-col cols="5">
									<v-row
										v-for="details of computedViewAssetDetails"
										:key="details.text"
										class="pa-0 ma-0"
									>
										<v-col cols="5" class="pa-0 ma-0 pigeon--text">
											{{ details.text }}
										</v-col>
										<v-col cols="7" class="pa-0 ma-0 text-wrap wrap" style="word-wrap: anywhere">
											{{ details.value }}
										</v-col>
									</v-row>
								</v-col>
								<v-col cols="7">
									<div
										v-if="
											viewDetailsAsset.type === 'ASSET' &&
											viewDetailsAsset['systemContentType'] === 'Image'
										"
									>
										<v-img
											:src="getImageStaticAssetPreviewUrl(viewDetailsAsset)"
											max-height="250"
											contain
											@click="
												clickSelectImage(
													viewDetailsAsset,
													getImageStaticAssetPreviewUrl(viewDetailsAsset)
												)
											"
										/>
									</div>
								</v-col>
							</v-row>
						</v-col>
					</v-row>
				</v-container>
			</v-card>
		</div>

		<entity-dialog
			v-model="createFolderDialog"
			:title="$t('app.marketing.CREATE_FOLDER')"
			:width="600"
			@close="discardCreateFolder"
		>
			<div class="pt-3">
				<v-text-field
					v-model="tempFolderName"
					:label="$t('app.marketing.FOLDER_NAME')"
					filled
					rounded
				/>
				<div class="pt-3">
					<v-btn color="primary" class="mr-2" @click="createFolder">
						{{ $t('app.label.CREATE_ACTION') }}
					</v-btn>
					<cancel-action-button @cancelAction="discardCreateFolder" />
				</div>
			</div>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-message="deleteMessage"
			@entityDeleteDelegate="deleteAsset"
			@entityDeletionCancelled="cancelOrDiscardDelete"
		/>
	</div>
</template>

<script>
import ArrayToTree from 'array-to-tree';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import { TreeManagement } from '@/utils/TreeManagement';
import cloneDeep from 'lodash-es/cloneDeep';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import FileDragAndDrop from '@/components/commons/utils/FileDragAndDrop';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityDelete from '@/components/commons/EntityDelete';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import Toggle from '@/components/commons/utils/Toggle';
import startCase from 'lodash-es/startCase';

export default {
	name: 'ContentRepositoryBrowser',
	components: {
		EntityDialog,
		EntityDelete,
		CancelActionButton,
		FileDragAndDrop,
		EntityViewLoader,
		EntityTruncatedField,
		DashboardViewHeader,
		Toggle,
	},
	props: {
		cardClass: {
			type: String,
		},
		selectorMode: {
			type: Boolean,
			default: false,
		},
		readOnlyMode: {
			type: Boolean,
			default: false,
		},
		editImageAsset: {
			type: String,
		},
	},
	data() {
		return {
			folders: [],
			allFoldersArray: [],
			token: null,
			folderItems: [],
			previousFolderItems: [],
			openNodes: [],
			previousOpenNodes: [],
			loadingTree: false,
			loadingContentTree: false,
			selectedFolders: [],
			selectedFolder: null,
			search: null,
			isSorting: false,
			sortBy: 'name',
			sortByItems: [
				{ value: 'name', text: 'Name' },
				{ value: 'modifiedDate', text: 'Modified Date' },
			],
			sortDirection: 'ASC',
			sortDirectionItems: [
				{ value: 'ASC', text: 'Asc' },
				{ value: 'DESC', text: 'Desc' },
			],
			login: null,
			password: null,
			fileUploadMode: false,
			filesToUpload: [],
			createFolderDialog: false,
			tempFolderName: null,
			uploading: false,
			viewDetails: false,
			viewDetailsAsset: false,
			entityDeleteDialog: false,
			tempDeleteEntity: null,
			deleteMessage: null,
		};
	},
	computed: {
		...mapGetters('marketing', {
			getContentHubFolders: 'getContentHubFolders',
		}),
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
		}),
		...mapGetters('applicationState', {
			getContentHubToken: 'getContentHubToken',
		}),
		computedConfiguration() {
			return this.getEnvironmentConfiguration.find(
				(el) => el.type === 'contentHubEnvironment' && el.isActive
			);
		},
		computedViewAssetDetails() {
			return Object?.keys(this?.viewDetailsAsset)?.map((el) => {
				return {
					text: startCase(el),
					value: this.viewDetailsAsset[el],
				};
			});
		},
	},
	mounted() {
		if (this.getContentHubToken) {
			this.token = this.getContentHubToken;
			this.loadFolders();
		}
	},
	methods: {
		authorize() {
			if (!this.computedConfiguration || !this.computedConfiguration['publicGateway']) {
				EventBus.$emit(this.$t('app.error.NO_CONTENT_HUB_ENV'));
				EventBus.$emit('global-error', this.$t('app.error.NO_CONTENT_HUB_ENV'));
				return;
			}

			const formDataUserToken = new URLSearchParams();
			formDataUserToken.append('grant_type', 'password');
			formDataUserToken.append('client_id', 'frontend');
			formDataUserToken.append('username', this.login);
			formDataUserToken.append('password', this.password);

			let promiseToken = this.axios.post(
				`${this.computedConfiguration['publicGateway']}/api/v1/identity-provider/auth/realms/${this.computedConfiguration['tenantName']}/protocol/openid-connect/token`,
				formDataUserToken,
				{
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded',
					},
					transformRequest: [],
				}
			);

			promiseToken
				.then((tokenResponse) => {
					this.token = tokenResponse.data['access_token'];
					this.$store.dispatch(
						'applicationState/setContentHubToken',
						tokenResponse.data['access_token']
					);
					this.login = null;
					this.password = null;
					this.loadFolders();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		loadFolders() {
			this.loadingTree = true;
			if (this.editImageAsset) {
				this.clickEditImageAsset();
			}
			this.axios
				.get(
					`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/folder/all`,
					{
						headers: {
							Authorization: `Bearer ${this.token}`,
						},
						params: {
							sortDirection: this.sortDirection,
							sortBy: this.sortBy,
						},
					}
				)
				.then((response) => {
					this.allFoldersArray = response.data;
					this.fillTree(response.data);
				})
				.catch((error) => {
					if (error.response && error.response.status === 401) {
						this.login = null;
						this.password = null;
						this.token = null;
						this.$store.dispatch('applicationState/removeContentHubToken', null);
					} else {
						EventBus.$emit('global-error', error);
					}
				})
				.finally((_) => {
					this.loadingTree = false;
				});
		},
		fillTree(payload) {
			let openFolderIdCache = sessionStorage.getItem('openFolderId');
			let openFolderId = openFolderIdCache ? openFolderIdCache : '0';

			payload.forEach((item) => (item['children'] = []));

			this.folders = [];
			this.folders.push({
				id: '0',
				name: 'Content Hub',
				children: [],
				parentId: null,
			});
			this.folders[0].children.push(
				...ArrayToTree(payload, {
					parentProperty: 'parentId',
				})
			);

			this.$store.dispatch('marketing/setContentHubFolders', cloneDeep(this.folders));

			this.clickSelectFolder({
				id: openFolderId,
				name: 'Content Hub',
				parentId: null,
			});
			this.openNodes.push('0');
			if (openFolderId !== '0') {
				this.openNodes.push(openFolderId);
				let oneOfFolderId = openFolderId;
				while (payload.filter((folderId) => folderId.id === oneOfFolderId)[0].parentId) {
					oneOfFolderId = payload.filter((folderId) => folderId.id === oneOfFolderId)[0].parentId;
					this.openNodes.push(oneOfFolderId);
				}
			}
			sessionStorage.setItem('openFolderId', openFolderId);
		},
		clickSelectImage(item, staticUrl) {
			this.$emit('selectImage', {
				contentItem: item,
				url: staticUrl,
			});
		},
		clickSelectFolderInTree(event) {
			if (event) {
				let itemId = event[0];
				if (itemId) {
					this.selectedFolder = TreeManagement.lookupTreeNode(this.folders, itemId);
					this.selectFolder(itemId);
					if (!this.editImageAsset) {
						sessionStorage.setItem('openFolderId', itemId);
					}
				}
			}
		},
		clickSelectFolder(item) {
			this.selectedFolders = [];
			this.selectedFolders.push(item.id);
			this.selectedFolder = item; //this trigger clickSelectFolderInTree
			this.selectFolder(item.id);
		},
		clickSelectParentFolder() {
			this.selectedFolders = [];
			let parentId = '0';
			if (this.selectedFolder.parentId) {
				parentId = this.selectedFolder.parentId;
			}
			this.selectedFolders.push(parentId);
			this.selectedFolder = TreeManagement.lookupTreeNode(this.folders, parentId);
		},
		selectFolder(itemId) {
			this.folderItems = [];
			if (itemId !== '0') {
				this.axios
					.post(
						`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/searchAll`,
						{
							archived: false,
							name: '',
							parentFolderId: itemId,
							sort: '-modifiedDate',
						},
						{
							headers: {
								Authorization: `Bearer ${this.token}`,
								Range: '1-500',
							},
						}
					)
					.then((response) => {
						this.folderItems = response.data.sort((a, b) => {
							if (a.type === 'FOLDER') {
								return 1;
							} else {
								return 0;
							}
						});
						this.previousFolderItems = this.folderItems;
					})
					.catch((error) => {
						if (error.response && error.response.status === 401) {
							this.login = null;
							this.password = null;
							this.token = null;
						} else {
							EventBus.$emit('global-error', error);
						}
					});
			} else {
				this.folderItems.push(...this.folders[0].children);
				this.previousFolderItems = this.folderItems;
			}
		},
		clickEditImageAsset() {
			this.axios
				.get(
					`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/asset/${this.editImageAsset}`
				)
				.then((response) => {
					sessionStorage.setItem('openFolderId', response.data.folderId);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		clickSearchInTree(searchItemName) {
			if (searchItemName && searchItemName.length > 2) {
				this.loadingContentTree = true;
				this.folderItems = [];
				this.axios
					.post(
						`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/searchAll`,
						{
							archived: false,
							name: searchItemName,
							parentFolderId: '',
							sort: '-modifiedDate',
						},
						{
							headers: {
								Authorization: `Bearer ${this.token}`,
								Range: '1-500',
							},
						}
					)
					.then((response) => {
						this.folderItems = response.data.sort((a, b) => {
							if (a.type === 'FOLDER') {
								return 1;
							} else {
								return 0;
							}
						});
						if (this.previousOpenNodes.length === 0) this.previousOpenNodes = this.openNodes;
						this.openNodes = [];
						this.openNodes.push('0');
						this.folderItems.forEach((item) => {
							this.showSearchFolders(item);
						});
					})
					.catch((error) => {
						if (error.response && error.response.status === 401) {
							this.login = null;
							this.password = null;
							this.token = null;
						} else {
							EventBus.$emit('global-error', error);
						}
					})
					.finally((_) => {
						this.loadingContentTree = false;
					});
			} else if (searchItemName === '') {
				this.clickClearSearchInTree();
			}
		},
		showSearchFolders(foundItem) {
			let openFolderId = foundItem.parentId;
			if (foundItem.folderId) {
				openFolderId = foundItem.folderId;
			}
			if (openFolderId && openFolderId !== '0') {
				if (this.openNodes.indexOf(openFolderId) === -1) {
					this.openNodes.push(openFolderId);
				}
				let oneOfFolder = this.allFoldersArray.filter(
					(folderId) => folderId.id === openFolderId
				)[0];

				let oneOfFolderId = openFolderId;
				while (
					this.allFoldersArray.filter((folderId) => folderId.id === oneOfFolderId)[0].parentId
				) {
					oneOfFolder = this.allFoldersArray.filter((folderId) => folderId.id === oneOfFolderId)[0];
					oneOfFolderId = oneOfFolder.parentId;

					if (this.openNodes.indexOf(oneOfFolderId) === -1) {
						this.openNodes.push(oneOfFolderId);
					}
				}
			}
		},
		clickClearSearchInTree() {
			this.folderItems = this.previousFolderItems;
			this.openNodes = this.previousOpenNodes;
			this.previousOpenNodes = [];
		},
		clickSorting() {
			this.loadFolders();
			this.isSorting = false;
		},
		openSorting() {
			this.isSorting = !this.isSorting;
		},
		getImageStaticAssetPreviewUrl(item) {
			let assetUrl = `${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/assets`;
			assetUrl = `${assetUrl}/${item.id}/preview`;
			return assetUrl;
		},
		getStaticAssetUrl(item) {
			let assetUrl = `${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}`;
			assetUrl = `${assetUrl}${item['assetUrl']}`;
			return assetUrl;
		},
		updateUploadFiles(event) {
			this.filesToUpload = event;
		},
		cancelUpload() {
			this.fileUploadMode = false;
			this.filesToUpload = [];
		},
		uploadFiles() {
			if (this.selectedFolder && this.selectedFolder.id !== '0') {
				if (this.filesToUpload && this.filesToUpload.length > 0) {
					this.uploading = true;
					let promises = [];
					for (let file of this.filesToUpload) {
						let data = new FormData();
						data.append('file', file);

						let promise = this.axios.post(
							`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/asset/create`,
							data,
							{
								headers: {
									'Content-Type': 'multipart/form-data',
									Authorization: `Bearer ${this.token}`,
								},
								transformRequest: [],
								params: {
									filename: file.name,
									folderId: this.selectedFolder.id,
								},
							}
						);

						promises.push(promise);
					}

					Promise.all(promises)
						.then((responses) => {
							for (let response of responses) {
								if (response.data.errors) {
									EventBus.$emit('global-error', response.data.errors[0].message);
								}
							}
							this.filesToUpload = [];
							this.selectFolder(this.selectedFolder.id);
							EventBus.$emit('files-dnd-reset');
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally(() => {
							this.uploading = false;
						});
				} else {
					EventBus.$emit('global-warning', 'Files to upload are not specified.');
				}
			} else {
				EventBus.$emit('global-warning', 'Folder to upload the files is not selected.');
			}
		},
		initCreateFolder() {
			this.createFolderDialog = true;
		},
		discardCreateFolder() {
			this.createFolderDialog = false;
			this.tempFolderName = null;
		},
		createFolder() {
			if (this.tempFolderName) {
				if (this.selectedFolder) {
					let tempParentFolderId = this.selectedFolder.id !== '0' ? this.selectedFolder.id : null;

					this.axios
						.post(
							`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/folder/create`,
							{
								name: this.tempFolderName,
								parentId: tempParentFolderId,
								type: 'FOLDER',
								folderType: 'DEFAULT',
							},
							{
								headers: {
									'Content-Type': 'application/json',
									Authorization: `Bearer ${this.token}`,
								},
							}
						)
						.then((result) => {
							if (result.data.errors) {
								EventBus.$emit('global-error', result.data.errors[0].message);
							} else {
								if (this.selectedFolder.id !== '0') {
									this.selectFolder(this.selectedFolder.id);
									TreeManagement.addNode(this.folders, result.data, 'parentId');
								} else {
									this.loadFolders();
								}
								this.discardCreateFolder();
							}
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				}
			}
		},
		viewAssetDetails(asset) {
			this.viewDetailsAsset = cloneDeep(asset);
			this.viewDetails = true;
		},
		viewDetailsBackToBrowsing() {
			this.viewDetails = false;
			this.viewDetailsAsset = null;
		},
		clickDeleteAsset(asset) {
			this.deleteMessage = this.$t('app.notification.PERMANENT_DELETION_WITH_NAME', {
				name: asset.filename,
				type: 'Asset',
			});
			this.entityDeleteDialog = true;
			this.tempDeleteEntity = asset;
		},
		deleteAsset(asset) {
			this.axios
				.delete(
					`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/asset/${asset.id}`,
					{
						headers: {
							Authorization: `Bearer ${this.token}`,
						},
					}
				)
				.then()
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
			this.entityDeleteDialog = false;
			this.deleteItem(asset);
		},
		deleteFolder(folder) {
			this.axios
				.delete(
					`${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/folder/${folder.id}`,
					{
						headers: {
							Authorization: `Bearer ${this.token}`,
						},
					}
				)
				.then((result) => {
					if (result.data.errors) {
						EventBus.$emit('global-error', result.data.errors[0].message);
					} else {
						this.deleteItem(folder);
						TreeManagement.deleteNode(this.folders, folder);
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		deleteItem(item) {
			let removeItemIndex = this.folderItems.indexOf(item);
			if (removeItemIndex !== -1) this.folderItems.splice(removeItemIndex, 1);
		},
		cancelOrDiscardDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.deleteMessage = null;
		},
	},
};
</script>

<style scoped>
.asset-card {
	height: 210px;
}
.v-dialog .header-content-hub {
	margin-left: 12px !important;
	margin-right: 12px !important;
}
</style>

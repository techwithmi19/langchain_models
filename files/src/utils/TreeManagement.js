import cloneDeep from 'lodash-es/cloneDeep';
import findIndex from 'lodash-es/findIndex';

export const TreeManagement = {
	lookupTreeNode(nodes, itemId, childrenKey = 'children', idKey = 'id') {
		let result;
		for (let node of nodes) {
			if (node[idKey] === itemId) {
				result = node;
				break;
			} else if (node[childrenKey]) {
				let temp = TreeManagement.lookupTreeNode(node[childrenKey], itemId, childrenKey);
				if (temp) {
					result = temp;
					break;
				}
			}
		}
		return result;
	},
	lookupTreeNodeByOriginalEntity(nodes, itemId, itemKey = 'id', childrenKey = 'children') {
		let result;
		for (let node of nodes) {
			if (node?.originalEntity?.[itemKey] === itemId) {
				result = node;
				break;
			} else if (node[childrenKey]) {
				let temp = TreeManagement.lookupTreeNodeByOriginalEntity(
					node[childrenKey],
					itemId,
					itemKey,
					childrenKey
				);
				if (temp) {
					result = temp;
					break;
				}
			}
		}
		return result;
	},
	lookupTreeNodes(nodes, itemId, childrenKey = 'children', idKey = 'id') {
		let result = [];
		for (let node of nodes) {
			if (node[idKey] === itemId) {
				result.push(node);
			}

			if (node[childrenKey]) {
				let temp = TreeManagement.lookupTreeNodes(node[childrenKey], itemId, childrenKey);
				if (temp) {
					result.push(...temp);
				}
			}
		}
		return result;
	},
	lookupTreeParentNode(nodes, itemId, parentNode, childrenKey = 'children', idKey = 'id') {
		let result;
		for (let node of nodes) {
			if (node[idKey] === itemId) {
				result = parentNode;
				break;
			} else if (node[childrenKey]) {
				let temp = TreeManagement.lookupTreeParentNode(
					node[childrenKey],
					itemId,
					node,
					childrenKey,
					idKey
				);
				if (temp) {
					result = temp;
					break;
				}
			}
		}
		return result;
	},
	enrichNodeWithUniqueId(node) {
		if (!node['uniqueId']) {
			node['uniqueId'] = `${node.id}_${node['version'] ? node['version'] : Math.random()}`;
		}
	},
	addNode(nodes, node, parentKey, addChildren, childrenKey = 'children', idKey = 'id') {
		TreeManagement.enrichNodeWithUniqueId(node);
		if (!node[childrenKey] && addChildren) {
			node[childrenKey] = [];
		}

		if (parentKey && node[parentKey]) {
			let parentNode = TreeManagement.lookupTreeNode(nodes, node[parentKey], childrenKey, idKey);
			if (parentNode) {
				if (!parentNode[childrenKey]) {
					parentNode[childrenKey] = [];
				}
				parentNode[childrenKey].push(node);
			} else {
				console.error('Cannot add node to tree: ', nodes, node, parentKey);
			}
		} else {
			nodes.push(node);
		}
	},
	addNodeByParentId(nodes, node, parentId, addChildren, childrenKey = 'children', idKey = 'id') {
		TreeManagement.enrichNodeWithUniqueId(node);
		if (!node[childrenKey] && addChildren) {
			node[childrenKey] = [];
		}

		if (parentId) {
			let parentNode = TreeManagement.lookupTreeNode(nodes, parentId, childrenKey, idKey);
			if (parentNode) {
				if (!parentNode[childrenKey]) {
					parentNode[childrenKey] = [];
				}
				parentNode[childrenKey].push(node);
			} else {
				console.error('Cannot add node to tree: ', nodes, node, parentId);
			}
		} else {
			nodes.push(node);
		}
	},
	updateNode(nodes, node, childrenKey = 'children', idKey = 'id') {
		TreeManagement.enrichNodeWithUniqueId(node);

		let nodeToUpdate = TreeManagement.lookupTreeNode(nodes, node[idKey], childrenKey);
		if (nodeToUpdate) {
			Object.assign(nodeToUpdate, node);
		} else {
			console.error('Cannot update node in tree: ', nodes, node);
		}
	},
	moveNode(nodes, node, targetParentId, childrenKey = 'children') {
		let sourceNode = TreeManagement.lookupTreeNode(nodes, node.id, childrenKey);
		let sourceParentNode = TreeManagement.lookupTreeParentNode(nodes, node.id, null, childrenKey);
		let targetParentNode = TreeManagement.lookupTreeNode(nodes, targetParentId, childrenKey);

		//remove node from old Parent
		if (sourceParentNode) {
			sourceParentNode[childrenKey] = sourceParentNode[childrenKey].filter(
				(el) => el.id !== node.id
			);
		} //remove node from root
		else {
			const idx = findIndex(nodes, (el) => {
				return node.id === el.id;
			});
			nodes.splice(idx, 1);
		}
		let temp = node;
		TreeManagement.enrichNodeWithUniqueId(temp);
		if (!temp[childrenKey]) {
			temp[childrenKey] = [];
		}

		if (sourceNode[childrenKey] && sourceNode[childrenKey].length > 0) {
			temp[childrenKey].push(...sourceNode[childrenKey]);
		}
		if (targetParentNode) {
			targetParentNode[childrenKey].push(temp);
		} else {
			//add node to root
			nodes.push(temp);
		}
	},
	deleteNode(nodes, node, childrenKey = 'children', idKey = 'id') {
		let parentNode = TreeManagement.lookupTreeParentNode(nodes, node[idKey], null, childrenKey);
		if (parentNode) {
			parentNode[childrenKey] = parentNode[childrenKey].filter((el) => {
				return el[idKey] !== node[idKey];
			});
		} else {
			let rootNodeToDelete = nodes.findIndex((el) => el[idKey] === node[idKey]);

			if (rootNodeToDelete >= 0) {
				nodes = cloneDeep(nodes.filter((el) => el[idKey] !== node[idKey]));
			} else {
				console.error('Cannot delete node from tree: ', nodes, node);
			}
		}

		return nodes;
	},
};

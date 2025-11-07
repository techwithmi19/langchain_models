export default {
	entityTableHeaders: {
		globalSearchHeaders: [
			{
				value: 'id',
				text: 'ID',
				display: true,
				align: 'left',
			},
			{
				value: 'name',
				text: 'Name',
				display: true,
				align: 'left',
				type: 'text',
				link: true,
			},
			{
				value: 'type',
				text: 'Type',
				display: true,
				align: 'left',
			},
			{
				value: 'tags',
				text: 'Tags',
				type: 'tags',
				display: true,
				align: 'left',
			},
			{
				value: 'technicalData',
				text: 'Technical Data',
				type: 'custom',
				display: true,
				align: 'left',
			},
			{
				value: 'changeRequestId',
				text: 'Change Request',
				display: true,
				align: 'right',
			},
			{
				value: 'externalId',
				text: 'External Id',
				align: 'left',
				display: false,
			},
			{
				value: 'legacyId',
				text: 'Legacy Id',
				align: 'left',
				display: false,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'deletedTimestamp',
				text: 'Deleted Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
		],
	},
};

export const downloadFile = (src: string, fileName: string) => {
	const link = document.createElement('a');
	link.href = src;
	link.setAttribute('download', fileName);

	document.body.appendChild(link);

	link.click();
	link.remove();
};

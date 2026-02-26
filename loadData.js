const fs = require('node:fs/promises');

async function loadFData(path) {
	try{
		const rawData = await fs.readFile(path, 'utf8');
		const data = JSON.parse(rawData);
		return data;
	}catch (err) {
		console.error(err);
		throw err;
	};
};

module.exports = { loadFData};

		

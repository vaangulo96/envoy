const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
	imageURI: {
		type:String,
		required: true,
		unique: true,
	},
	height: {
		type: String,
	},
	width: {
		type: String,
	},
	timeStamp: {
		type: Date,
		default: Date.now
	},
});

//export schema as a model for api integration

module.exports = mongoose.model('Data', dataSchema);


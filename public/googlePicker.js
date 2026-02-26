
function pickerInit(gapi,appId,authToken,callback){
	const view = new gapi.picker.PhotosView().setAppId(appId);

	const picker = new gapi.picker.PickerBuilder()
		.addView(view)
		.setOAuthToken(authToken)
		.setCallBack(callback)
		.setApiDriveEnabled(false)
		.build();
	picker.setVisible(true);
};

function pCallback(data){
	if (data.action == gapi.picker.Action.PICKED){
		const sessionId = data.sessionId;
		fetch('/api/media-items', {
			method: 'POST',
			headers:{
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({sessionId: sessionId}),
		});
	}
};

module.exports = {pickerInit, pCallback};

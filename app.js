const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const clientData = require('./client_secret.json').web;
const {google} = require('googleapis');
const crypto = require('crypto');
const http = require('http');
const https = require('https');
const url = require('url');
require('dotenv').config();

const googlePicker = require('./public/googlePicker.js');

//import routes
const pages = require('./routes/pageRoutes.js');

//init oauth2 client
const authClient = new google.auth.OAuth2(
	clientData.client_id,
	clientData.client_secret,
	`${clientData.redirect_uris[0]}auth/google/callback`,
);

const scopes = ['https://www.googleapis.com/auth/drive.metadata.readonly','https://www.googleapis.com/auth/drive.file','https://www.googleapis.com/auth/photospicker.mediaitems.readonly'];

//credential var  ***note that refresh token should be stored in Mongo Db
let userCredential = {
	id: clientData.client_id,
	token: null,
}

let PICKER_URI = null;

let MEDIA = null;

//initialize app with wrapper
async function main(){

	const app = express();

	//set the view engine
	
	app.set('view engine', 'pug');

	//start oauth flow
	app.use(session({
		secret: process.env.SECRET,
		resave: false,
		saveUninitialized: false,
	}));

	//redirect user to oauth server w/ authUrl
	app.get('/auth/google', async (req,res)=>{
		const state = crypto.randomBytes(32).toString('hex');
		req.session.state = state;
		const authUrl = authClient.generateAuthUrl({
			access_type: 'offline',
			scope: scopes[2],
			include_granted_scopes: true,
			state:state,
		});
		res.redirect(authUrl);
	});

	//receive callback from oauth server
	app.get('/auth/google/callback',async (req,res)=>{
		let q = url.parse(req.url, true).query;
		if (q.error){
			console.log(`Error: ${q.error}`);
		} else if(q.state !== req.session.state){
			console.log('state mismatch. Possible CSRF');	
			res.end('response stopped, state mismatch');
		} else {
			let {tokens} = await authClient.getToken(q.code);
			authClient.setCredentials(tokens);

			//in production save refresh token to Mongo Db
			userCredential.token = tokens;

			/*if(tokens.scope.includes(scopes[0])){

				//example using Drive api
				const drive = google.drive('v3');
				drive.files.list({
					auth: authClient,
					pageSize: 10,
					fields: 'nextPageToken, files(id, name)',
				}, (err1,res1) =>{
					if(err1) {
						console.log(`The API returned an error: ${err1}`);
					}
					const rawFiles = res1.data.files;
					if (rawFiles.length){
						FILES.data = rawFiles.map((file)=>{

							return {
								name: file.name,
								id: file.id,
							};
						});
						FILES.wasLoaded = true;
					}else{
						console.log('No files found.');
					}
				});
			}else{
				console.log("authorization denied");
			}*/
		}
		res.redirect('http://localhost:3000');
	});

	/*need to add token revocation*/ 
	
	//app redirects after auth to create uri for  picker gui
	

	//app handling the ssion id received from client 
	app.get('/api/media-items', async (req,res)=>{
		const {sessionId} = req.query;
		if(!sessionId){
			return res.status(400).send('session ID required');
		}
		try{
			const response = await fetch(`https://photospicker.googleapis.com${sessionId}`,{
				headers:{
					'Authorization':`Bearer ${authCliet.credentials.access_token}`
				}
			});
			if(!response.ok){
				throw new Error(`API call failed ${response.statusText}`);
			}
			const rawMedia = await response.json();
			MEDIA = res.json(rawMedia.pickedMediaItems);//an array

		}catch (error){
			console.error('Error listing media',error);
			res.status(500).send('Failed to retrieve media');
		}
	});

	//reads and post user input
	app.use(bodyParser.json());

	//static files
	app.use(express.static('public'));

	//set routes
	app.use('myCv/imgCRUD', pages);

	//set landing page
	app.get('/',(req,res) =>{
		res.render('index',{
			userCred: userCredential,
			pickerUri: PICKER_URI

		});
});

	//MongoDB connection
	mongoose.connect(process.env.MONGO_URI,{useNewUrlParser: true, useUnifiedTopology: true}).then(()=>console.log("MongoDB connected")).catch(err => console.log(err));

	//start server
	const server = http.createServer(app);
	const port = process.env.PORT;

	server.listen(port,() => {
		console.log(`server is running on port ${port}`);
	});
};

main().catch(console.error);

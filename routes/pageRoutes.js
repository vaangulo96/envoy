//routes for spa site interactions
//
//module variables

const express = require('express');

const router = express.Router();

const Data = require('../models/data');

//POST route to handle job request/commission 

//check if page to be rendered has images available in MongoDB

//if not do initial load of images from google drive
//const images = [];

//save data to mongoDB
//
//for i in images:
//   let data = new Data({i});
//   await data.save();

module.exports = router;

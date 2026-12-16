
const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

const getGridFSBucket = () => {
  if (!mongoose.connection.db) {
    throw new Error("MongoDB is not connected");
  }

  return new GridFSBucket(mongoose.connection.db, {
    bucketName: "bookImages"
  });
};

module.exports = getGridFSBucket;

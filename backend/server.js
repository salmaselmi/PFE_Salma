const express = require('express');
const app = express();
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
dotenv.config();


mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('DB Connected'))
    .catch(err => console.log(`DB connection error: ${err.message}`));

mongoose.connection.on('error', err => {
    console.log(`DB connection error: ${err.message}`);
});


app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use(cors());


const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');

app.use('/auth', authRoutes);
app.use('/user', userRoutes);


app.use(function (err, req, res, next) {
    if (err.name === 'UnauthorizedError') {
        res.status(401).json({ error: 'Unauthorized!' });
    }
});


const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`A Node Js API is listening on port: ${port}`);
});

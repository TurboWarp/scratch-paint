const path = require('path');
const webpack = require('webpack');

const HtmlWebpackPlugin = require('html-webpack-plugin');

const autoprefixer = require('autoprefixer');
const postcssVars = require('postcss-simple-vars');
const postcssImport = require('postcss-import');

module.exports = {
    mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    devtool: 'cheap-module-source-map',
    devServer: {
        static: false,
        host: '0.0.0.0',
        allowedHosts: 'all',
        port: process.env.PORT || 8078,
        client: {
            overlay: false
        }
    },
    entry: {
        playground: './src/playground/playground.jsx'
    },
    output: {
        path: path.resolve(__dirname, 'playground'),
        filename: '[name].js',
        clean: true
    },
    module: {
        rules: [{
            test: /\.jsx?$/,
            loader: 'babel-loader',
            include: path.resolve(__dirname, 'src'),
            options: {
                plugins: ['transform-object-rest-spread'],
                presets: [
                    ['@babel/preset-env', {
                        targets: ['last 3 versions', 'Safari >= 8', 'iOS >= 8']}],
                    '@babel/preset-react']
            }
        },
        {
            test: /\.css$/,
            use: [{
                loader: 'style-loader'
            }, {
                loader: 'css-loader',
                options: {
                    modules: {
                        localIdentName: '[name]_[local]_[hash:base64:5]',
                        namedExport: false,
                        exportLocalsConvention: 'camelCase'
                    },
                    importLoaders: 1
                }
            }, {
                loader: 'postcss-loader',
                options: {
                    postcssOptions: {
                        plugins: [
                            postcssImport,
                            postcssVars,
                            autoprefixer
                        ]
                    }
                }
            }]
        },
        {
            test: /\.(png|svg|woff2)$/i,
            type: 'asset/inline'
        }]
    },
    plugins: [
        new webpack.DefinePlugin({
            'process.env.DEBUG': Boolean(process.env.DEBUG)
        }),
        new HtmlWebpackPlugin({
            template: 'src/playground/index.ejs',
            title: 'Scratch 3.0 Paint Editor Playground'
        })
    ]
};

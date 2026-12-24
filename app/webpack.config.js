/* eslint-disable @typescript-eslint/no-require-imports, no-undef */

const fs = require('node:fs');
const path = require('node:path');
const webpack = require('webpack');

// Extract current project version
const pyproject = fs.readFileSync(
    path.resolve(__dirname, '../pyproject.toml'),
    'utf-8'
);
const projectSection = pyproject.match(
    /^\[project\]\r?\n([\s\S]*?)(?=\r?\n\[|(?![\s\S]))/m
);
const versionMatch = projectSection?.[1].match(
    /^version\s*=\s*["']([^"']+)["']/m
);
if (!versionMatch) {
    throw new Error('Could not find project version in pyproject.toml');
}
const version = versionMatch[1];

module.exports = {
    name: 'mainapp',
    entry: './src/app.tsx',
    output: {
        path: path.resolve(__dirname, '../teamized/static/teamized/app/'),
        filename: 'mainapp.js',
    },
    resolve: {
        extensions: ['.ts', '.tsx', '.js', '.css'],
        /**
         * Aliases - must match the following files:
         * - eslint.config.mjs
         * - tsconfig.json
         */
        alias: {
            '@/shadcn/*': [path.resolve(__dirname, 'shadcn/*')],
            '@/teamized/*': [path.resolve(__dirname, 'src/*')],
        },
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
            {
                test: /\.css$/i,
                include: path.resolve(__dirname, 'src'),
                use: [
                    'style-loader',
                    'css-loader',
                    {
                        loader: 'postcss-loader',
                        options: {
                            postcssOptions: {
                                plugins: [['@tailwindcss/postcss']],
                            },
                        },
                    },
                ],
            },
        ],
    },
    plugins: [
        new webpack.DefinePlugin({
            __TEAMIZED_VERSION__: JSON.stringify(version),
        }),
    ],
};

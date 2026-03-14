const path = require('path')

module.exports = {
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      src: path.resolve(__dirname, 'src'),
    },
    configure: (webpackConfig, { env }) => {
      if (env === 'production' && Array.isArray(webpackConfig.optimization?.minimizer)) {
        webpackConfig.optimization.minimizer.forEach(minimizer => {
          if (minimizer?.constructor?.name === 'CssMinimizerPlugin') {
            const currentOptions = minimizer.options?.minimizerOptions || {}

            minimizer.options.minimizerOptions = {
              ...currentOptions,
              preset: ['default', { calc: false }],
            }
          }
        })
      }

      return webpackConfig
    },
  },
  style: {
    postcss: {
      mode: 'file',
    },
  },
}

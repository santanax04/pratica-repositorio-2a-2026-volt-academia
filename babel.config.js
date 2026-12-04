module.exports = function (api) {
  api.cache(true);

  return {
    presets: [['babel-preset-expo']],

    // Correção para a versão web: o preset do NativeWind reescrevia até os arquivos internos do
    // react-native-web, criando um ciclo de importação (página em branco no navegador/Azure).
    // Por isso ele é aplicado a tudo, exceto ao react-native-web.
    overrides: [
      {
        exclude: /[\\/]node_modules[\\/]react-native-web[\\/]/,
        presets: ['nativewind/babel'],
      },
    ],

    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],

          alias: {
            '@': './',
            'tailwind.config': './tailwind.config.js',
          },
        },
      ],
      'react-native-worklets/plugin',
    ],
  };
};

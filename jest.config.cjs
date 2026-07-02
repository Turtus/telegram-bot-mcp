/** @type {import('jest').Config} */
module.exports = {
    testEnvironment: 'node',
    roots: ['<rootDir>/src'],
    // Strip the `.js` extension the NodeNext source uses so imports resolve to the .ts files.
    moduleNameMapper: {
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
    setupFiles: ['<rootDir>/jest.setup.cjs'],
    // Transpile TS to CommonJS so tests run without the --experimental-vm-modules flag.
    transform: {
        '^.+\\.tsx?$': ['ts-jest', {tsconfig: {module: 'CommonJS'}}],
    },
};

// gulpfile.js - Simple HTML partials with gulp-file-include
const gulp = require('gulp');
const { src, dest } = gulp;
const sass = require('gulp-sass')(require('sass'));
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cleanCSS = require('gulp-clean-css');
const sourcemaps = require('gulp-sourcemaps');
const browserSync = require('browser-sync').create();
const fileinclude = require('gulp-file-include');
const plumber = require('gulp-plumber');
const uglify = require('gulp-uglify');
const imagemin = require('gulp-imagemin');
const mozjpeg = require('imagemin-mozjpeg');
const optipng = require('imagemin-optipng');
const gifsicle = require('imagemin-gifsicle');
const svgo = require('imagemin-svgo');
const gulpif = require('gulp-if');
const del = require('del');
const fs = require('fs');

// Environment
const isProduction = process.env.NODE_ENV === 'production';

// Paths
const paths = {
  scss: { src: 'src/scss/**/*.scss', watch: 'src/scss/**/*.scss', dest: 'dist/css' },
  js: { src: 'src/js/**/*.js', dest: 'dist/js' },
  html: { pages: 'src/html/pages/**/*.html', watch: 'src/html/**/*.html', dest: 'dist' },
  images: { src: 'src/images/**/*.{jpg,jpeg,png,svg,gif,webp}', dest: 'dist/images' },
  video: { src: 'src/video/**/*.{mp4,webm,mov,avi}', dest: 'dist/video' },
  assets: { src: 'src/assets/**/*', dest: 'dist/assets' }
};

// Clean dist folder
function clean() {
  return del(['dist']);
}

// Sass
function styles() {
  return src(paths.scss.src)
    .pipe(sourcemaps.init())
    .pipe(sass({ includePaths: ['node_modules'] }).on('error', sass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(gulpif(isProduction, cleanCSS()))
    .pipe(sourcemaps.write('.'))
    .pipe(dest(paths.scss.dest))
    .pipe(browserSync.stream());
}

// JS
function scripts() {
  return src(paths.js.src)
    .pipe(plumber())
    .pipe(gulpif(isProduction, uglify()))
    .pipe(dest(paths.js.dest))
    .pipe(browserSync.stream());
}

// HTML with partials
function html() {
  return src(paths.html.pages)
    .pipe(plumber())
    .pipe(fileinclude({
      prefix: '@@',
      basepath: '@file',
      context: {
        year: new Date().getFullYear()
      }
    }))
    .pipe(dest(paths.html.dest))
    .pipe(browserSync.stream());
}

// Images
function images() {
  return gulp.src(paths.images.src, { encoding: false })
    .pipe(gulpif(isProduction, imagemin([
      gifsicle({ interlaced: true }),
      mozjpeg({ quality: 75, progressive: true }),
      optipng({ optimizationLevel: 5 }),
      svgo()
    ])))
    .pipe(gulp.dest(paths.images.dest));
}

// Video
function video() {
  if (!fs.existsSync('src/video')) return Promise.resolve();
  return src(paths.video.src, { encoding: false })
    .pipe(dest(paths.video.dest));
}

// Assets
function assets() {
  if (!fs.existsSync('src/assets')) return Promise.resolve();
  return src(paths.assets.src, { since: gulp.lastRun(assets) })
    .pipe(dest(paths.assets.dest));
}

// Serve & watch
function serve() {
  browserSync.init({
    server: { baseDir: 'dist' },
    notify: false,
    open: true
  });

  gulp.watch(paths.scss.watch, styles);
  gulp.watch(paths.js.src, scripts);
  gulp.watch(paths.html.watch, html);
  gulp.watch(paths.images.src, images);
  gulp.watch(paths.video.src, video);
  gulp.watch(paths.assets.src, assets);
}

// Tasks
exports.clean = clean;
exports.styles = styles;
exports.scripts = scripts;
exports.html = html;
exports.images = images;
exports.video = video;
exports.assets = assets;
exports.serve = serve;

exports.default = gulp.series(
  clean,
  gulp.parallel(styles, scripts, html, images, video, assets),
  serve
);

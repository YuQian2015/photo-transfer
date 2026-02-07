const path = require('path');
const fs = require('fs');
const ExifReader = require('exifreader');
const config = require('../config');
const { getVal, getNum, extractGroup } = require('../utils/exif-helpers');

/**
 * 完整解析图片 EXIF / IPTC / XMP 信息
 * @param {string} filename - uploads 目录中的文件名
 * @returns {object|null}
 */
function parseFullExif(filename) {
  const filePath = path.join(config.dirs.uploads, filename);

  if (!config.patterns.exifSupported.test(filename)) return null;

  try {
    const buffer = fs.readFileSync(filePath);
    const tags = ExifReader.load(buffer, { expanded: true });

    const exif = tags.exif || {};
    const gps = tags.gps || {};
    const iptc = tags.iptc || {};
    const xmp = tags.xmp || {};

    const result = {
      image: extractGroup(tags.file, {
        FileType: 'fileType',
        MIMEType: 'mimeType',
      }),

      dateTime: parseDateTimeTags(exif),
      gps: parseGpsTags(gps),
      camera: parseCameraTags(exif),
      lens: parseLensTags(exif),
      exposure: parseExposureTags(exif),
      color: parseColorTags(exif),
      advanced: parseAdvancedTags(exif, tags),
      size: parseSizeTags(exif),
      iptc: parseIptcTags(iptc),
      xmp: parseXmpTags(xmp),
      allTags: collectAllRawTags(tags),
    };

    return result;
  } catch (err) {
    console.error('EXIF 解析错误:', filename, err.message);
    return null;
  }
}

// ========== 私有解析函数 ==========

function parseDateTimeTags(exif) {
  return {
    original: getVal(exif.DateTimeOriginal),
    digitized: getVal(exif.DateTimeDigitized),
    modified: getVal(exif.DateTime),
    offsetOriginal: getVal(exif.OffsetTimeOriginal),
    offsetDigitized: getVal(exif.OffsetTimeDigitized),
    offset: getVal(exif.OffsetTime),
    subsecOriginal: getVal(exif.SubSecTimeOriginal),
    subsecDigitized: getVal(exif.SubSecTimeDigitized),
    subsec: getVal(exif.SubSecTime),
  };
}

function parseGpsTags(gps) {
  if (gps.Latitude === undefined || gps.Longitude === undefined) return null;

  return {
    latitude: gps.Latitude,
    longitude: gps.Longitude,
    altitude: gps.Altitude ?? null,
    altitudeRef: getVal(gps.GPSAltitudeRef),
    speed: gps.GPSSpeed ?? null,
    speedRef: getVal(gps.GPSSpeedRef),
    direction: gps.GPSImgDirection ?? null,
    directionRef: getVal(gps.GPSImgDirectionRef),
    destBearing: gps.GPSDestBearing ?? null,
    destBearingRef: getVal(gps.GPSDestBearingRef),
    dateStamp: getVal(gps.GPSDateStamp),
    timeStamp: getVal(gps.GPSTimeStamp),
    processingMethod: getVal(gps.GPSProcessingMethod),
    mapDatum: getVal(gps.GPSMapDatum),
    hPositioningError: gps.GPSHPositioningError ?? null,
  };
}

function parseCameraTags(exif) {
  return {
    make: getVal(exif.Make),
    model: getVal(exif.Model),
    software: getVal(exif.Software),
    bodySerialNumber: getVal(exif.BodySerialNumber),
    cameraOwner: getVal(exif.CameraOwnerName),
    copyright: getVal(exif.Copyright),
    artist: getVal(exif.Artist),
    uniqueCameraModel: getVal(exif.UniqueCameraModel),
  };
}

function parseLensTags(exif) {
  return {
    make: getVal(exif.LensMake),
    model: getVal(exif.LensModel),
    serialNumber: getVal(exif.LensSerialNumber),
    spec: getVal(exif.LensSpecification),
  };
}

function parseExposureTags(exif) {
  return {
    fNumber: getNum(exif.FNumber),
    exposureTime: getNum(exif.ExposureTime),
    exposureTimeDesc: getVal(exif.ExposureTime),
    iso: getNum(exif.ISOSpeedRatings) || getNum(exif.PhotographicSensitivity),
    exposureProgram: getVal(exif.ExposureProgram),
    exposureMode: getVal(exif.ExposureMode),
    exposureBias: getNum(exif.ExposureBiasValue),
    focalLength: getNum(exif.FocalLength),
    focalLength35mm: getNum(exif.FocalLengthIn35mmFilm),
    maxAperture: getNum(exif.MaxApertureValue),
    meteringMode: getVal(exif.MeteringMode),
    flash: getVal(exif.Flash),
    flashRaw: getNum(exif.Flash),
    shutterSpeed: getNum(exif.ShutterSpeedValue),
    aperture: getNum(exif.ApertureValue),
    brightness: getNum(exif.BrightnessValue),
    subjectDistance: getNum(exif.SubjectDistance),
    subjectDistanceRange: getVal(exif.SubjectDistanceRange),
    digitalZoom: getNum(exif.DigitalZoomRatio),
    sceneCaptureType: getVal(exif.SceneCaptureType),
    sceneType: getVal(exif.SceneType),
    sensingMethod: getVal(exif.SensingMethod),
    lightSource: getVal(exif.LightSource),
    gainControl: getVal(exif.GainControl),
    contrast: getVal(exif.Contrast),
    saturation: getVal(exif.Saturation),
    sharpness: getVal(exif.Sharpness),
  };
}

function parseColorTags(exif) {
  return {
    whiteBalance: getVal(exif.WhiteBalance),
    colorSpace: getVal(exif.ColorSpace),
    componentsConfig: getVal(exif.ComponentsConfiguration),
    compressedBitsPerPixel: getNum(exif.CompressedBitsPerPixel),
    yCbCrPositioning: getVal(exif.YCbCrPositioning),
    imageDescription: getVal(exif.ImageDescription),
    orientation: getVal(exif.Orientation),
    orientationRaw: getNum(exif.Orientation),
    resolutionUnit: getVal(exif.ResolutionUnit),
    xResolution: getNum(exif.XResolution),
    yResolution: getNum(exif.YResolution),
    compression: getVal(exif.Compression),
  };
}

function parseAdvancedTags(exif, tags) {
  return {
    exifVersion: getVal(exif.ExifVersion),
    flashpixVersion: getVal(exif.FlashpixVersion),
    interopIndex: getVal(
      exif.InteroperabilityIndex ||
      (tags.interoperability && tags.interoperability.InteroperabilityIndex)
    ),
    makerNote: exif.MakerNote ? '(binary data present)' : null,
    userComment: getVal(exif.UserComment),
    imageUniqueID: getVal(exif.ImageUniqueID),
    recommendedExposureIndex: getNum(exif.RecommendedExposureIndex),
    sensitivityType: getVal(exif.SensitivityType),
  };
}

function parseSizeTags(exif) {
  return {
    width:
      getNum(exif.ImageWidth) ||
      getNum(exif.PixelXDimension) ||
      getNum(exif.ExifImageWidth),
    height:
      getNum(exif.ImageLength) ||
      getNum(exif.PixelYDimension) ||
      getNum(exif.ExifImageHeight),
    thumbWidth: getNum(exif.ThumbnailLength),
  };
}

function parseIptcTags(iptc) {
  return {
    headline: getVal(iptc.Headline),
    caption: getVal(iptc['Caption/Abstract']),
    credit: getVal(iptc.Credit),
    source: getVal(iptc.Source),
    copyrightNotice: getVal(iptc.CopyrightNotice),
    byline: getVal(iptc['By-line']),
    bylineTitle: getVal(iptc['By-lineTitle']),
    city: getVal(iptc.City),
    subLocation: getVal(iptc['Sub-location']),
    state: getVal(iptc['Province/State']),
    country: getVal(iptc['Country/PrimaryLocationName']),
    countryCode: getVal(iptc['Country/PrimaryLocationCode']),
    category: getVal(iptc.Category),
    keywords: getVal(iptc.Keywords),
    specialInstructions: getVal(iptc.SpecialInstructions),
    dateCreated: getVal(iptc.DateCreated),
    timeCreated: getVal(iptc.TimeCreated),
    objectName: getVal(iptc.ObjectName),
    urgency: getVal(iptc.Urgency),
  };
}

function parseXmpTags(xmp) {
  return {
    rating: getVal(xmp.Rating),
    label: getVal(xmp.Label),
    creator: getVal(xmp.creator),
    title: getVal(xmp.title),
    description: getVal(xmp.description),
    subject: getVal(xmp.subject),
    createDate: getVal(xmp.CreateDate),
    modifyDate: getVal(xmp.ModifyDate),
    creatorTool: getVal(xmp.CreatorTool),
    rights: getVal(xmp.rights),
    format: getVal(xmp.format),
  };
}

function collectAllRawTags(tags) {
  const allRaw = {};
  for (const [group, groupTags] of Object.entries(tags)) {
    if (!groupTags || typeof groupTags !== 'object') continue;
    for (const [key, val] of Object.entries(groupTags)) {
      if (val === null || val === undefined) continue;
      const v = getVal(val);
      const n = getNum(val);
      if (v !== null || n !== null) {
        allRaw[`${group}:${key}`] = v || n;
      }
    }
  }
  return allRaw;
}

module.exports = { parseFullExif };

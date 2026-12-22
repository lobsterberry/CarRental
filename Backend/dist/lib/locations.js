import { databasePool } from "./db.js";
const locationColumns = `
  l.id, l.name, l."nameTh", l.city, l."cityTh", l."countryCode",
  l."timeZone", l."airportCode"
`;
export async function readCountries(code = null) {
    const { rows } = await databasePool().query(`SELECT c.code, c.name, c."nameTh", c.flag, c."currencyCode", c."drivingSide",
       COALESCE((
         SELECT json_agg(location ORDER BY location.name)
         FROM (
           SELECT ${locationColumns}
           FROM locations AS l
           WHERE l."countryCode" = c.code
         ) AS location
       ), '[]'::json) AS locations
     FROM countries AS c
     WHERE ($1::bpchar IS NULL OR c.code = $1)`, [code]);
    return rows;
}
export async function readLocations({ countryCode, city, id }) {
    const { rows } = await databasePool().query(`SELECT ${locationColumns}, json_build_object(
       'code', c.code, 'name', c.name, 'nameTh', c."nameTh", 'flag', c.flag,
       'currencyCode', c."currencyCode", 'drivingSide', c."drivingSide"
     ) AS country
     FROM locations AS l
     JOIN countries AS c ON c.code = l."countryCode"
     WHERE ($1::bpchar IS NULL OR l."countryCode" = $1)
       AND ($2::text IS NULL OR l.city ILIKE $2 OR l."cityTh" LIKE $2)
       AND ($3::text IS NULL OR l.id = $3)
     ORDER BY l."countryCode", l.city, l.name`, [countryCode ?? null, city === undefined ? null : `%${city}%`, id ?? null]);
    return rows;
}

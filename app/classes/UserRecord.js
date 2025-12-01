class UserRecord {
    /** @type {string} */
    code;
    /** @type {string} */
    region;
    /** @type {string} */
    name;
    /** @type {string} */
    phone;
    /** @type {string} */
    email;
    
    /** 
     * @type {{
     *      role: string
     * }}
     **/
    inputs_map;

    /** @type {boolean} */
    disabled;

    /**
     * @type {Array<{
     *      code: string
     * }>}
     */
    member_group_regions_v2;

    /** @type {Array<string>} */
    accessible_group_regions;

    /**
     * @type {Array<{
     *      entity_code: string,
     *      primary: boolean
     * }>}
     */
    entities;
}

module.exports = {
    UserRecord
};

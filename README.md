<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>


# Create role (roles.service.ts)

```ts
async create(createRoleDto: CreateRoleDto) {
    // Verifica si ya existe un rol con el mismo nombre
    const roleExist = await this.roleModel.findOne({
      name: createRoleDto.name,
    });

    // Si el rol ya existe, se lanza un error 409
    if (roleExist) {
      throw new ConflictException('Role already exists');
    }

    // Arreglo para almacenar los IDs de los permisos
    const permissionsRole: Types.ObjectId[] = [];

    // Si el DTO incluye permisos, se validan uno por uno
    if (createRoleDto.permissions && createRoleDto.permissions.length > 0) {
      for (const permissions of createRoleDto.permissions) {
        // Buscar el permiso por nombre
        const permissionFound =
          await this.permissionsService.findPermissionByName(permissions.name);

        // Si el permiso no existe, se lanza error
        if (!permissionFound) {
          throw new ConflictException(
            `Permission ${permissions.name} does not exist`,
          );
        }

        // Se guarda el ObjectId del permiso
        permissionsRole.push(permissionFound._id);
      }
    }

    // Crear el rol con su nombre y permisos asociados
    const role = new this.roleModel({
      name: createRoleDto.name,
      permissions: permissionsRole,
    });

    // Guardar el rol en la base de datos
    return role.save();
  }
```

## Que entra a este metodo

```json
{
  "name": "ADMIN",
  "permissions": [
    { "name": "READ" },
    { "name": "WRITE" }
  ]
}
```

Este objeto vive solo en memoria, NO en Mongo.

--- 

### LINEA 1

```ts
const roleExist = await this.roleModel.findOne({ name: createRoleDto.name });
```

#### Qué hace exactamente:

1. Mongoose crea una consulta:

    - “Busca UN documento cuyo name sea ADMIN”

2. Mongo responde:

    - Documento → existe

    - null → no existe

3. await hace que:

    - roleExist tenga el documento

    - o null

#### Por qué existe esta línea

Mongo permite duplicados, así que tú preguntas antes.

---

### LINEA 2

```ts
if (roleExist) throw new ConflictException(...)
```

- Si roleExist !== null

- Se lanza un error HTTP 409

- Se detiene el método

- Nada se guarda

---

### LINEA 3

```ts
const permissionsRole: Types.ObjectId[] = [];
```

- Se crea un arreglo vacío

- Vive solo en memoria

- Aquí se guardarán IDs, no objetos

---

### LINEA 4

```ts
if (createRoleDto.permissions && createRoleDto.permissions.length > 0)
```

- Verifica que el usuario mandó permisos

- Evita errores si no manda nada

---

### LINEA 5

```ts
for (const permissions of createRoleDto.permissions)
```

- Recorre:

```json
[{ "name": "READ" }, { "name": "WRITE" }]
```

---

### LINEA 6

```ts
const permissionFound =
  await this.permissionsService.findPermissionByName(permissions.name);
```

#### Qué pasa aquí

1. Se busca en Mongo:

```js
{ name: "READ" }
```

2. Mongo responde:

    - Documento → existe

    - null → no existe

---

### LINEA 7

```ts
if (!permissionFound) throw new ConflictException(...)
```

- Si el permiso no existe

- Se detiene todo

- Nada se guarda

---

### LINEA 8

```ts
permissionsRole.push(permissionFound._id);
```

- Se toma solo el _id

- El objeto completo NO se guarda

- El arreglo queda así:

```js
[ObjectId("..."), ObjectId("...")]
```

---

### LINEA 9

```ts
const role = new this.roleModel({ ... });
```

- Se crea un documento en memoria

- Todavía NO está en Mongo

- Contiene:

```ts
{
  name: "ADMIN",
  permissions: [ObjectId, ObjectId]
}
```

---

### LINEA 10

```ts
return role.save();
```

#### Qué pasa

  1. Mongoose envía el documento a Mongo

  2. Mongo lo guarda

  3. Mongo genera _id

  4. Mongo responde

  5. Mongoose devuelve el documento completo

---

# Update Role (roles.service.ts)


```ts
async update(id: string, updateRoleDto: UpdateRoleDto) {
    // Verificar que exista
    const roleExist = await this.findOne(id);

    // Objeto de actualización dinámico
    const updateData: Partial<any> = {};

    // Validar nombre (si viene)
    if (updateRoleDto.name) {
      const newRoleExist = await this.findRoleByName(updateRoleDto.name);

      if (
        newRoleExist &&
        newRoleExist._id.toString() !== roleExist._id.toString()
      ) {
        throw new ConflictException('Role name already exists');
      }

      updateData.name = updateRoleDto.name;
    }

    // Validar permisos (si vienen)
    if (updateRoleDto.permissions && updateRoleDto.permissions.length > 0) {
      const permissionsRole: Types.ObjectId[] = [];

      for (const permissions of updateRoleDto.permissions) {
        const permissionFound =
          await this.permissionsService.findPermissionByName(permissions.name);

        if (!permissionFound) {
          throw new ConflictException(
            `Permission ${permissions.name} does not exist`,
          );
        }

        permissionsRole.push(permissionFound._id);
      }

      updateData.permissions = permissionsRole;
    }

    // Si no viene nada, no actualices
    if (Object.keys(updateData).length === 0) {
      return this.findOne(id, true);
    }

    // Ejecutar update
    await roleExist.updateOne(updateData);

    return this.findOne(id, true);
  }
```

## Qué entra
```json
{
  "name": "SUPER_ADMIN",
  "permissions": [{ "name": "READ" }]
}
```

---

### LINEA 1

```ts
const roleExist = await this.findOne(id);
```

- Busca el rol por ID

- Si no existe → error 404

- Si existe → sigue

---


### LINEA 2

```ts
const updateData: Partial<any> = {};
```

- Objeto vacío

- Aquí se pondrán solo los campos que vengan

---

### LINEA 3

```ts
if (updateRoleDto.name)
```

- Verifica si mandaron name

--- 

### LINEA 4

```ts
const newRoleExist = await this.findRoleByName(updateRoleDto.name);
```

- Busca si otro rol tiene ese nombre

---

### LINEA 5
```ts
if (newRoleExist && newRoleExist._id !== roleExist._id)
```

- Si existe otro rol

- Y no es el mismo

- Error 409

---

### LINEA 6

```ts
updateData.name = updateRoleDto.name;
```

- Se guarda en memoria:

```ts
{ name: "SUPER_ADMIN" }
```

---

### LINEA 7 (permisos)

Mismo proceso que en create:

    - Buscar permiso

    - Validar

    - Convertir a ObjectId

    - Guardar en arreglo

---

### LINEA 8

```ts
updateData.permissions = permissionsRole;
```

Ahora updateData puede verse así:

```ts
{
  name: "SUPER_ADMIN",
  permissions: [ObjectId("...")]
}
```

---

### LINEA 9

```ts
await roleExist.updateOne(updateData);
```

#### Qué hace Mongo

```js
db.roles.updateOne(
  { _id },
  { $set: updateData }
)
```


- Solo actualiza esos campos

- No devuelve documento

---

### LINEA 10
```ts
return this.findOne(id, true);
```

- Se vuelve a consultar

- Se devuelve el rol actualizado

---

# deletedPermissionsOfRole (roles.service.ts)

```ts
async deletedPermissionsOfRole(id: string, updateRoleDto: UpdateRoleDto) {
    // Verificar que exista el rol
    const roleExist = await this.findOne(id);

    // Validar que vengan permisos
    if (!updateRoleDto.permissions || updateRoleDto.permissions.length === 0) {
      throw new BadRequestException('Permissions are required');
    }

    // Convertir nombres a ObjectId
    const permissionsIds: Types.ObjectId[] = [];

    for (const permission of updateRoleDto.permissions) {
      const permissionFound =
        await this.permissionsService.findPermissionByName(permission.name);

      if (!permissionFound) {
        throw new NotFoundException(`Permission ${permission.name} not found`);
      }

      permissionsIds.push(permissionFound._id);
    }

    // Eliminar solo esos permisos
    const updatedRole = await this.roleModel
      .findByIdAndUpdate(
        id,
        {
          $pull: {
            permissions: { $in: permissionsIds },
          },
        },
        { new: true },
      )
      .populate('permissions');

    return updatedRole;
  }
```

## Que entra: 

```json
{
  "permissions": [{ "name": "READ" }]
}
```

---

### LINEA 1
```ts
const roleExist = await this.findOne(id);
```

- Verifica que el rol exista

---

### LINEA 2

```ts
if (!updateRoleDto.permissions || updateRoleDto.permissions.length === 0)
```

- Si no mandan permisos → error

---

### LINEA 3

```ts
const permissionsIds: Types.ObjectId[] = [];
```

- Arreglo vacío en memoria

---

### LINEA 4 (loop)

- Buscar cada permiso

- Validar que exista

- Guardar su _id

---

### LINEA 5
```ts
$pull: { permissions: { $in: permissionsIds } }
```

#### Qué hace Mongo

  - Recorre el arreglo permissions

  - Elimina solo los IDs indicados

  - No toca los demás

---

### LINEA 6

```ts
{ new: true }
```

- Mongo devuelve el documento actualizado
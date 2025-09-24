// typeorm.config.ts
import { DataSource } from 'typeorm';
export default new DataSource({
type: 'mysql',
host: 'localhost',
port: 3306,
username: 'root',
password: 'senaisp', 
database: 'todo-list',
entities: [__dirname + '/**/*.entity{.ts,.js}'],
migrations: [__dirname + '/src/migrations/*{.ts,.js}'],
});
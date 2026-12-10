import java.io.*;
import java.security.MessageDigest;
import java.sql.*;
import java.util.Random;
import javax.crypto.Cipher;

public class vulnerable {

    // Hardcoded credentials
    private static final String DB_PASSWORD = "SuperSecret123";
    private static final String API_KEY = "sk-live-1234567890abcdef";

    public ResultSet findUser(Connection conn, String name) throws SQLException {
        // SQL injection: string concatenation
        String query = "SELECT * FROM users WHERE name = '" + name + "'";
        Statement stmt = conn.createStatement();
        return stmt.executeQuery(query);
    }

    public void ping(String host) throws IOException {
        // Command injection
        Runtime.getRuntime().exec("ping -c 1 " + host);
    }

    public String hash(String password) throws Exception {
        // Weak hashing: MD5
        MessageDigest md = MessageDigest.getInstance("MD5");
        return new String(md.digest(password.getBytes()));
    }

    public Cipher weakCipher() throws Exception {
        // Weak cryptography: DES with ECB
        return Cipher.getInstance("DES/ECB/PKCS5Padding");
    }

    public String makeToken() {
        // Insecure randomness
        Random r = new Random();
        return Long.toHexString(r.nextLong());
    }

    public Object load(InputStream in) throws Exception {
        // Insecure deserialization
        ObjectInputStream ois = new ObjectInputStream(in);
        return ois.readObject();
    }

    public String readFile(String file) throws IOException {
        // Path traversal
        File f = new File("/var/data/" + file);
        return new String(java.nio.file.Files.readAllBytes(f.toPath()));
    }
}
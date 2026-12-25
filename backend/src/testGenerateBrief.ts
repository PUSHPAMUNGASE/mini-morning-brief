import { generateBrief } from "./services/briefService";

const testBrief = async () => {
    try {
        const result = await generateBrief("2026-09-21");

        console.log(
            JSON.stringify(result, null, 2)
        );
    } catch (error) {
        console.error("Error generating brief:", error);
    }
};

testBrief();